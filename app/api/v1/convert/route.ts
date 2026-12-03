import { NextRequest } from "next/server";
import { ApiValidationError, convertImage } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/convert", async (buffer, formData) => {
    const format = formData.get("format")?.toString();
    if (!format) {
      throw new ApiValidationError(
        "Missing required 'format' parameter (jpg, jpeg, png, webp, avif).",
        "MISSING_FORMAT",
        400
      );
    }
    const qualityRaw = formData.get("quality")?.toString();
    const background = formData.get("background")?.toString();

    return convertImage(buffer, {
      format,
      quality: qualityRaw ? Number(qualityRaw) : undefined,
      background,
    });
  });
}
