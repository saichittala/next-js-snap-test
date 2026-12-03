import { NextRequest } from "next/server";
import { removeBackgroundImage } from "@/lib/api/image-processor";
import { handleCorsOptions, handleImageApiRequest } from "@/lib/api/route-handler";

export const runtime = "nodejs";
export const maxDuration = 10;

export function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(req: NextRequest) {
  return handleImageApiRequest(req, "/api/v1/remove-background", async (buffer, formData) => {
    const bgColor = formData.get("bg_color")?.toString();
    const refineEdgesRaw = formData.get("refine_edges")?.toString();
    const format = formData.get("format")?.toString() ?? "png";
    const qualityRaw = formData.get("quality")?.toString();

    return removeBackgroundImage(buffer, {
      bgColor,
      refineEdges: refineEdgesRaw !== "false",
      format,
      quality: qualityRaw ? Number(qualityRaw) : undefined,
    });
  });
}
