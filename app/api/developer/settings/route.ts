import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql } from "@/lib/db";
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

  await ensureSchema();
  const sql = getSql();

  const updated = await sql`
    UPDATE api_projects
    SET
      name = COALESCE(${name ?? null}, name),
      rate_limit_per_min = COALESCE(${rateLimit ?? null}, rate_limit_per_min)
    WHERE id = ${body.projectId} AND user_id = ${user.id}
    RETURNING
      id,
      name,
      slug,
      rate_limit_per_min AS "rateLimitPerMin",
      monthly_quota AS "monthlyQuota",
      created_at AS "createdAt"
  `;

  if (updated.length === 0) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  return NextResponse.json({ project: updated[0] });
}
