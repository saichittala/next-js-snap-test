import { NextRequest } from "next/server";
import { enhanceImage, type EnhanceMode } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/enhance", async (buffer, formData) => {
    const mode = (formData.get("mode")?.toString() || "full") as EnhanceMode;
    const scaleRaw = formData.get("scale")?.toString();
    const strengthRaw = formData.get("strength")?.toString();
    const format = formData.get("format")?.toString() ?? null;
    const qualityRaw = formData.get("quality")?.toString();

    return enhanceImage(buffer, {
      mode,
      scale: scaleRaw ? Number(scaleRaw) : 2,
      strength: strengthRaw ? Number(strengthRaw) : 0.75,
      format,
      quality: qualityRaw ? Number(qualityRaw) : undefined,
    });
  });
}
