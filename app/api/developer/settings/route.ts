import { NextRequest, NextResponse } from "next/server";
import { getSanityServerClient } from "@/lib/sanity/client";
import { getSessionUser } from "@/lib/api/session";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    projectId?: string;
    name?: string;
    rateLimitPerMin?: number;
  };

  if (!body.projectId) {
    return NextResponse.json({ error: "Missing projectId." }, { status: 400 });
  }

  const name = body.name?.trim();
  if (name !== undefined && (name.length < 1 || name.length > 80)) {
    return NextResponse.json(
      { error: "Project name must be between 1 and 80 characters." },
      { status: 400 }
    );
  }

  const rateLimit =
    body.rateLimitPerMin !== undefined
      ? Math.max(10, Math.min(300, Math.round(body.rateLimitPerMin)))
      : undefined;

  const client = getSanityServerClient();
  const existing = await client.fetch<{
    _id: string;
    name: string;
    slug: string;
    rateLimitPerMin: number;
    monthlyQuota: number;
    createdAt: string;
  } | null>(
    `*[_type == "apiProject" && _id == $projectId && userId == $userId][0]{
      _id, name, slug, rateLimitPerMin, monthlyQuota, createdAt
    }`,
    { projectId: body.projectId, userId: user.id }
  );

  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const patchData: Record<string, unknown> = {};
  if (name !== undefined) patchData.name = name;
  if (rateLimit !== undefined) patchData.rateLimitPerMin = rateLimit;

  const updated = await client
    .patch(body.projectId)
    .set(patchData)
    .commit<{
      _id: string;
      name: string;
      slug: string;
      rateLimitPerMin: number;
      monthlyQuota: number;
      createdAt: string;
    }>();

  return NextResponse.json({
    project: {
      id: updated._id,
      name: updated.name,
      slug: updated.slug,
      rateLimitPerMin: updated.rateLimitPerMin,
      monthlyQuota: updated.monthlyQuota,
      createdAt: updated.createdAt,
    },
  });
}
