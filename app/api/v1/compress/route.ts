import { NextRequest } from "next/server";
import { compressImage } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/compress", async (buffer, formData) => {
    const qualityRaw = formData.get("quality")?.toString();
    const format = formData.get("format")?.toString() ?? null;
    const lossless = formData.get("lossless")?.toString() === "true";

    return compressImage(buffer, {
      quality: qualityRaw ? Number(qualityRaw) : undefined,
      format,
      lossless,
    });
  });
}
