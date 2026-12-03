import { NextRequest } from "next/server";
import { resizeImage, type FitMode } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/resize", async (buffer, formData) => {
    const widthRaw = formData.get("width")?.toString();
    const heightRaw = formData.get("height")?.toString();
    const fit = formData.get("fit")?.toString() as FitMode | undefined;
    const withoutEnlargement = formData.get("withoutEnlargement")?.toString() === "true";
    const format = formData.get("format")?.toString() ?? null;
    const qualityRaw = formData.get("quality")?.toString();

    return resizeImage(buffer, {
      width: widthRaw ? Number(widthRaw) : undefined,
      height: heightRaw ? Number(heightRaw) : undefined,
      fit,
      withoutEnlargement,
      format,
      quality: qualityRaw ? Number(qualityRaw) : undefined,
    });
  });
}
