import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql } from "@/lib/db";
import { generateRawApiKey } from "@/lib/api/keys";
import { getSessionUser } from "@/lib/api/session";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSchema();
  const sql = getSql();

  const keys = await sql`
    SELECT
      k.id,
      k.project_id AS "projectId",
      p.name AS "projectName",
      k.name,
      k.key_prefix AS "keyPrefix",
      k.key_suffix AS "keySuffix",
      k.status,
      k.request_count AS "requestCount",
      k.last_used_at AS "lastUsedAt",
      k.revoked_at AS "revokedAt",
      k.created_at AS "createdAt"
    FROM api_keys k
    INNER JOIN api_projects p ON p.id = k.project_id
    WHERE k.user_id = ${user.id}
    ORDER BY k.created_at DESC
  `;

  return NextResponse.json({
    keys: keys.map((k) => ({
      ...k,
      requestCount: Number(k.requestCount || 0),
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { name?: string; projectId?: string };
  const name = (body.name || "").trim();
  if (!name || name.length > 80) {
    return NextResponse.json(
      { error: "Key name is required and must be under 80 characters." },
      { status: 400 }
    );
  }

  await ensureSchema();
  const sql = getSql();

  let projectId = body.projectId?.trim();
  if (projectId) {
    const owned = await sql`
      SELECT id FROM api_projects WHERE id = ${projectId} AND user_id = ${user.id} LIMIT 1
    `;
    if (owned.length === 0) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
  } else {
    const projects = await sql`
      SELECT id FROM api_projects WHERE user_id = ${user.id} ORDER BY created_at ASC LIMIT 1
    `;
    if (projects.length === 0) {
      projectId = crypto.randomUUID();
      await sql`
        INSERT INTO api_projects (id, user_id, name, slug, rate_limit_per_min, monthly_quota)
        VALUES (${projectId}, ${user.id}, 'Default Project', 'default', 60, 10000)
      `;
    } else {
      projectId = String(projects[0].id);
    }
  }

  const keyId = crypto.randomUUID();
  const { rawKey, keyPrefix, keySuffix, keyHash } = generateRawApiKey();

  await sql`
    INSERT INTO api_keys (id, project_id, user_id, name, key_prefix, key_suffix, key_hash, status)
    VALUES (${keyId}, ${projectId}, ${user.id}, ${name}, ${keyPrefix}, ${keySuffix}, ${keyHash}, 'active')
  `;

  return NextResponse.json(
    {
      key: {
        id: keyId,
        projectId,
        name,
        keyPrefix,
        keySuffix,
        status: "active",
        requestCount: 0,
        lastUsedAt: null,
        revokedAt: null,
        createdAt: new Date().toISOString(),
        rawKey, // Returned ONCE upon creation, never stored or returned again
      },
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { id?: string; action?: string };
  if (!body.id || body.action !== "revoke") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  await ensureSchema();
  const sql = getSql();

  const updated = await sql`
    UPDATE api_keys
    SET status = 'revoked', revoked_at = NOW()
    WHERE id = ${body.id} AND user_id = ${user.id}
    RETURNING id, status, revoked_at AS "revokedAt"
  `;

  if (updated.length === 0) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  return NextResponse.json({ key: updated[0] });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const keyId = req.nextUrl.searchParams.get("id");
  if (!keyId) {
    return NextResponse.json({ error: "Missing key id." }, { status: 400 });
  }

  await ensureSchema();
  const sql = getSql();

  const deleted = await sql`
    DELETE FROM api_keys
    WHERE id = ${keyId} AND user_id = ${user.id}
    RETURNING id
  `;

  if (deleted.length === 0) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: keyId });
}
