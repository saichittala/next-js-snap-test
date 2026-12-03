import { NextRequest } from "next/server";
import { ApiValidationError, cropImage } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/crop", async (buffer, formData) => {
    const leftRaw = formData.get("left")?.toString() ?? formData.get("x")?.toString();
    const topRaw = formData.get("top")?.toString() ?? formData.get("y")?.toString();
    const widthRaw = formData.get("width")?.toString();
    const heightRaw = formData.get("height")?.toString();

    if (leftRaw === undefined || topRaw === undefined || !widthRaw || !heightRaw) {
      throw new ApiValidationError(
        "Missing required crop parameters: 'left' (or 'x'), 'top' (or 'y'), 'width', and 'height'.",
        "MISSING_CROP_PARAMS",
        400
      );
    }

    const format = formData.get("format")?.toString() ?? null;
    const qualityRaw = formData.get("quality")?.toString();

    return cropImage(buffer, {
      left: Number(leftRaw),
      top: Number(topRaw),
      width: Number(widthRaw),
      height: Number(heightRaw),
      format,
      quality: qualityRaw ? Number(qualityRaw) : undefined,
    });
  });
}
