import { NextRequest, NextResponse } from "next/server";
import {
  ApiValidationError,
  MAX_UPLOAD_BYTES,
  type ProcessedImageResult,
} from "@/lib/api/image-processor";
import {
  authenticateApiKey,
  checkAndIncrementRateLimit,
  recordApiUsage,
} from "@/lib/api/keys";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Expose-Headers":
    "X-SnapIMG-Width, X-SnapIMG-Height, X-SnapIMG-Original-Bytes, X-SnapIMG-Output-Bytes, X-SnapIMG-Format, X-SnapIMG-Engine, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset",
};

export function handleCorsOptions() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

function jsonError(
  status: number,
  code: string,
  message: string,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        status,
      },
    },
    {
      status,
      headers: {
        ...CORS_HEADERS,
        ...(extraHeaders || {}),
      },
    }
  );
}

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function handleImageApiRequest(
  req: NextRequest,
  endpoint: string,
  processor: (buffer: Buffer, formData: FormData) => Promise<ProcessedImageResult>
): Promise<NextResponse> {
  const startedAt = Date.now();
  const ipAddress = getClientIp(req);

  // 1. Authenticate Bearer API key
  let authKey;
  try {
    authKey = await authenticateApiKey(req.headers.get("authorization"));
  } catch (err) {
    console.error(`[SnapIMG API] Auth error on ${endpoint}:`, err);
    return jsonError(
      503,
      "SERVICE_UNAVAILABLE",
      "Authentication service temporarily unavailable."
    );
  }

  if (!authKey) {
    return jsonError(
      401,
      "UNAUTHORIZED",
      "Missing, invalid, or revoked API key. Pass a valid key via 'Authorization: Bearer snap_live_...'."
    );
  }

  // 2. Enforce rate limiting
  const rateLimit = await checkAndIncrementRateLimit(authKey.keyId, authKey.rateLimitPerMin);
  const rateLimitHeaders: Record<string, string> = {
    "X-RateLimit-Limit": String(rateLimit.limit),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(rateLimit.resetEpochSeconds),
  };

  if (!rateLimit.allowed) {
    const retryAfter = Math.max(1, rateLimit.resetEpochSeconds - Math.floor(Date.now() / 1000));
    await recordApiUsage({
      keyId: authKey.keyId,
      projectId: authKey.projectId,
      endpoint,
      method: "POST",
      statusCode: 429,
      success: false,
      durationMs: Date.now() - startedAt,
      errorMessage: "Rate limit exceeded",
      ipAddress,
    });
    return jsonError(
      429,
      "RATE_LIMIT_EXCEEDED",
      `Rate limit of ${rateLimit.limit} requests/minute exceeded. Retry after ${retryAfter}s.`,
      { ...rateLimitHeaders, "Retry-After": String(retryAfter) }
    );
  }

  // 3. Parse multipart/form-data and extract image
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    await recordApiUsage({
      keyId: authKey.keyId,
      projectId: authKey.projectId,
      endpoint,
      method: "POST",
      statusCode: 400,
      success: false,
      durationMs: Date.now() - startedAt,
      errorMessage: "Expected multipart/form-data request body",
      ipAddress,
    });
    return jsonError(
      400,
      "INVALID_MULTIPART",
      "Request must be multipart/form-data with an 'image' file field.",
      rateLimitHeaders
    );
  }

  const fileEntry = formData.get("image") ?? formData.get("file");
  if (!fileEntry || typeof fileEntry === "string") {
    await recordApiUsage({
      keyId: authKey.keyId,
      projectId: authKey.projectId,
      endpoint,
      method: "POST",
      statusCode: 400,
      success: false,
      durationMs: Date.now() - startedAt,
      errorMessage: "Missing 'image' file field",
      ipAddress,
    });
    return jsonError(
      400,
      "MISSING_IMAGE",
      "Missing 'image' file field in multipart form data.",
      rateLimitHeaders
    );
  }

  if (fileEntry.size > MAX_UPLOAD_BYTES) {
    await recordApiUsage({
      keyId: authKey.keyId,
      projectId: authKey.projectId,
      endpoint,
      method: "POST",
      statusCode: 413,
      success: false,
      durationMs: Date.now() - startedAt,
      inputBytes: fileEntry.size,
      errorMessage: "File exceeds 4 MB limit",
      ipAddress,
    });
    return jsonError(
      413,
      "FILE_TOO_LARGE",
      `File exceeds maximum allowed size of ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`,
      rateLimitHeaders
    );
  }

  const inputBuffer = Buffer.from(await fileEntry.arrayBuffer());

  // 4. Process image
  try {
    const result = await processor(inputBuffer, formData);
    const durationMs = Date.now() - startedAt;

    await recordApiUsage({
      keyId: authKey.keyId,
      projectId: authKey.projectId,
      endpoint,
      method: "POST",
      statusCode: 200,
      success: true,
      durationMs,
      inputBytes: result.originalBytes,
      outputBytes: result.outputBytes,
      inputFormat: result.originalFormat,
      outputFormat: result.format,
      ipAddress,
    });

    const responseMode =
      req.nextUrl.searchParams.get("response") ||
      formData.get("response")?.toString() ||
      "binary";

    const metadataHeaders: Record<string, string> = {
      ...CORS_HEADERS,
      ...rateLimitHeaders,
      "X-SnapIMG-Width": String(result.width),
      "X-SnapIMG-Height": String(result.height),
      "X-SnapIMG-Original-Bytes": String(result.originalBytes),
      "X-SnapIMG-Output-Bytes": String(result.outputBytes),
      "X-SnapIMG-Format": result.format,
      "X-SnapIMG-Engine": result.engine,
    };

    if (responseMode === "json") {
      return NextResponse.json(
        {
          success: true,
          format: result.format,
          contentType: result.contentType,
          width: result.width,
          height: result.height,
          originalWidth: result.originalWidth,
          originalHeight: result.originalHeight,
          originalBytes: result.originalBytes,
          outputBytes: result.outputBytes,
          engine: result.engine,
          dataUrl: `data:${result.contentType};base64,${result.buffer.toString("base64")}`,
        },
        { status: 200, headers: metadataHeaders }
      );
    }

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        ...metadataHeaders,
        "Content-Type": result.contentType,
        "Content-Disposition": `inline; filename="snapimg-output.${result.format}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    if (err instanceof ApiValidationError) {
      await recordApiUsage({
        keyId: authKey.keyId,
        projectId: authKey.projectId,
        endpoint,
        method: "POST",
        statusCode: err.statusCode,
        success: false,
        durationMs,
        inputBytes: inputBuffer.length,
        errorMessage: err.message,
        ipAddress,
      });
      return jsonError(err.statusCode, err.code, err.message, rateLimitHeaders);
    }

    console.error(`[SnapIMG API] Unexpected error on ${endpoint}:`, err);
    await recordApiUsage({
      keyId: authKey.keyId,
      projectId: authKey.projectId,
      endpoint,
      method: "POST",
      statusCode: 500,
      success: false,
      durationMs,
      inputBytes: inputBuffer.length,
      errorMessage: err instanceof Error ? err.message : "Internal processing error",
      ipAddress,
    });
    return jsonError(
      500,
      "PROCESSING_FAILED",
      "An unexpected error occurred while processing the image.",
      rateLimitHeaders
    );
  }
}
