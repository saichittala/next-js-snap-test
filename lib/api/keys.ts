import crypto from "crypto";
import { getSanityServerClient } from "@/lib/sanity/client";

export interface AuthenticatedApiKey {
  keyId: string;
  projectId: string;
  userId: string;
  keyName: string;
  rateLimitPerMin: number;
  monthlyQuota: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetEpochSeconds: number;
}

export function generateRawApiKey(): {
  rawKey: string;
  keyPrefix: string;
  keySuffix: string;
  keyHash: string;
} {
  // 24 random bytes -> 32 base64url chars (192-bit cryptographic entropy)
  const randomPart = crypto.randomBytes(24).toString("base64url");
  const rawKey = `snap_live_${randomPart}`;
  const keyPrefix = rawKey.slice(0, 14);
  const keySuffix = rawKey.slice(-4);
  const keyHash = hashApiKey(rawKey);
  return { rawKey, keyPrefix, keySuffix, keyHash };
}

export function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  return token.length > 0 ? token : null;
}

export async function authenticateApiKey(
  authHeader: string | null
): Promise<AuthenticatedApiKey | null> {
  const token = extractBearerToken(authHeader);
  if (!token || !token.startsWith("snap_live_")) {
    return null;
  }

  const client = getSanityServerClient();
  const keyHash = hashApiKey(token);

  const row = await client.fetch<{
    _id: string;
    projectId: string;
    userId: string;
    name: string;
    status: string;
    project?: {
      rateLimitPerMin?: number;
      monthlyQuota?: number;
    } | null;
  } | null>(
    `*[_type == "apiKey" && keyHash == $keyHash && status == "active"][0]{
      _id,
      projectId,
      userId,
      name,
      status,
      "project": *[_type == "apiProject" && _id == ^.projectId][0]{
        rateLimitPerMin,
        monthlyQuota
      }
    }`,
    { keyHash }
  );

  if (!row || row.status !== "active") return null;

  return {
    keyId: row._id,
    projectId: row.projectId,
    userId: row.userId,
    keyName: row.name,
    rateLimitPerMin: Number(row.project?.rateLimitPerMin) || 60,
    monthlyQuota: Number(row.project?.monthlyQuota) || 10000,
  };
}

export async function checkAndIncrementRateLimit(
  keyId: string,
  limitPerMin: number
): Promise<RateLimitResult> {
  const client = getSanityServerClient();

  const nowMs = Date.now();
  const windowMinute = Math.floor(nowMs / 60000);
  const windowStartIso = new Date(windowMinute * 60000).toISOString();
  const expiresIso = new Date((windowMinute + 2) * 60000).toISOString();
  const resetEpochSeconds = (windowMinute + 1) * 60;
  const bucketId = `ratelimit-${keyId}-${windowMinute}`;

  await client.createIfNotExists({
    _id: bucketId,
    _type: "apiRateLimit",
    apiKeyId: keyId,
    windowStart: windowStartIso,
    requestCount: 0,
    expiresAt: expiresIso,
  });

  const updated = await client
    .patch(bucketId)
    .inc({ requestCount: 1 })
    .commit<{ requestCount: number }>();

  const currentCount = Number(updated?.requestCount ?? 1);
  const remaining = Math.max(0, limitPerMin - currentCount);

  return {
    allowed: currentCount <= limitPerMin,
    limit: limitPerMin,
    remaining,
    resetEpochSeconds,
  };
}

export async function recordApiUsage(params: {
  keyId: string;
  projectId: string;
  endpoint: string;
  method: string;
  statusCode: number;
  success: boolean;
  durationMs: number;
  inputBytes?: number;
  outputBytes?: number;
  inputFormat?: string;
  outputFormat?: string;
  errorMessage?: string;
  ipAddress?: string;
}): Promise<void> {
  try {
    const client = getSanityServerClient();
    const nowIso = new Date().toISOString();

    await client
      .transaction()
      .create({
        _id: `usage-${crypto.randomUUID()}`,
        _type: "apiUsage",
        apiKeyId: params.keyId,
        projectId: params.projectId,
        endpoint: params.endpoint,
        method: params.method,
        statusCode: params.statusCode,
        success: params.success,
        durationMs: Math.max(0, Math.round(params.durationMs)),
        inputBytes: params.inputBytes ?? 0,
        outputBytes: params.outputBytes ?? 0,
        inputFormat: params.inputFormat ?? null,
        outputFormat: params.outputFormat ?? null,
        errorMessage: params.errorMessage ?? null,
        ipAddress: params.ipAddress ?? null,
        createdAt: nowIso,
      })
      .patch(params.keyId, (p) =>
        p.setIfMissing({ requestCount: 0 }).inc({ requestCount: 1 }).set({ lastUsedAt: nowIso })
      )
      .commit();
  } catch (err) {
    console.error("[SnapIMG API] Failed to record usage in Sanity:", err);
  }
}
