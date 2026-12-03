import { NextRequest } from "next/server";
import { rotateImage } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/rotate", async (buffer, formData) => {
    const angleRaw = formData.get("angle")?.toString();
    const flip = formData.get("flip")?.toString() === "true";
    const flop = formData.get("flop")?.toString() === "true";
    const background = formData.get("background")?.toString();
    const format = formData.get("format")?.toString() ?? null;
    const qualityRaw = formData.get("quality")?.toString();

    return rotateImage(buffer, {
      angle: angleRaw !== undefined ? Number(angleRaw) : 90,
      flip,
      flop,
      background,
      format,
      quality: qualityRaw ? Number(qualityRaw) : undefined,
    });
  });
}
