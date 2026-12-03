import crypto from "crypto";
import { ensureSchema, getSql } from "@/lib/db";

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
  const keyPrefix = rawKey.slice(0, 14); // e.g., snap_live_Ab12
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

  await ensureSchema();
  const sql = getSql();
  const keyHash = hashApiKey(token);

  const rows = await sql`
    SELECT
      k.id AS key_id,
      k.project_id,
      k.user_id,
      k.name AS key_name,
      k.status,
      p.rate_limit_per_min,
      p.monthly_quota
    FROM api_keys k
    INNER JOIN api_projects p ON p.id = k.project_id
    WHERE k.key_hash = ${keyHash}
    LIMIT 1
  `;

  if (rows.length === 0) return null;
  const row = rows[0];
  if (row.status !== "active") return null;

  return {
    keyId: String(row.key_id),
    projectId: String(row.project_id),
    userId: String(row.user_id),
    keyName: String(row.key_name),
    rateLimitPerMin: Number(row.rate_limit_per_min) || 60,
    monthlyQuota: Number(row.monthly_quota) || 10000,
  };
}

export async function checkAndIncrementRateLimit(
  keyId: string,
  limitPerMin: number
): Promise<RateLimitResult> {
  await ensureSchema();
  const sql = getSql();

  const nowMs = Date.now();
  const windowMinute = Math.floor(nowMs / 60000);
  const windowStartIso = new Date(windowMinute * 60000).toISOString();
  const expiresIso = new Date((windowMinute + 2) * 60000).toISOString();
  const resetEpochSeconds = (windowMinute + 1) * 60;
  const bucketKey = `key:${keyId}:${windowMinute}`;

  // Opportunistic cleanup of expired buckets (non-blocking)
  sql`DELETE FROM api_rate_limits WHERE expires_at < NOW()`.catch(() => {});

  const rows = await sql`
    INSERT INTO api_rate_limits (bucket_key, api_key_id, window_start, request_count, expires_at)
    VALUES (${bucketKey}, ${keyId}, ${windowStartIso}::timestamptz, 1, ${expiresIso}::timestamptz)
    ON CONFLICT (bucket_key)
    DO UPDATE SET request_count = api_rate_limits.request_count + 1
    RETURNING request_count
  `;

  const currentCount = Number(rows[0]?.request_count ?? 1);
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
    await ensureSchema();
    const sql = getSql();

    await sql`
      INSERT INTO api_usage (
        api_key_id, project_id, endpoint, method, status_code, success,
        duration_ms, input_bytes, output_bytes, input_format, output_format,
        error_message, ip_address
      )
      VALUES (
        ${params.keyId},
        ${params.projectId},
        ${params.endpoint},
        ${params.method},
        ${params.statusCode},
        ${params.success},
        ${Math.max(0, Math.round(params.durationMs))},
        ${params.inputBytes ?? 0},
        ${params.outputBytes ?? 0},
        ${params.inputFormat ?? null},
        ${params.outputFormat ?? null},
        ${params.errorMessage ?? null},
        ${params.ipAddress ?? null}
      )
    `;

    await sql`
      UPDATE api_keys
      SET
        request_count = request_count + 1,
        last_used_at = NOW()
      WHERE id = ${params.keyId}
    `;
  } catch (err) {
    console.error("[SnapIMG API] Failed to record usage:", err);
  }
}
