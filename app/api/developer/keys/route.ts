import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSanityServerClient } from "@/lib/sanity/client";
import { generateRawApiKey } from "@/lib/api/keys";
import { getSessionUser } from "@/lib/api/session";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = getSanityServerClient();
  const keys = await client.fetch<
    {
      id: string;
      projectId: string;
      projectName: string;
      name: string;
      keyPrefix: string;
      keySuffix: string;
      status: "active" | "revoked";
      requestCount: number;
      lastUsedAt: string | null;
      revokedAt: string | null;
      createdAt: string;
    }[]
  >(
    `*[_type == "apiKey" && userId == $userId] | order(createdAt desc) {
      "id": _id,
      projectId,
      "projectName": coalesce(*[_type == "apiProject" && _id == ^.projectId][0].name, "Default Project"),
      name,
      keyPrefix,
      keySuffix,
      status,
      "requestCount": coalesce(requestCount, 0),
      lastUsedAt,
      revokedAt,
      createdAt
    }`,
    { userId: user.id }
  );

  return NextResponse.json({ keys });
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

  const client = getSanityServerClient();
  let projectId = body.projectId?.trim();

  if (projectId) {
    const owned = await client.fetch<{ _id: string } | null>(
      `*[_type == "apiProject" && _id == $projectId && userId == $userId][0]{ _id }`,
      { projectId, userId: user.id }
    );
    if (!owned) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
  } else {
    const existingProj = await client.fetch<{ _id: string } | null>(
      `*[_type == "apiProject" && userId == $userId] | order(createdAt asc)[0]{ _id }`,
      { userId: user.id }
    );
    if (existingProj) {
      projectId = existingProj._id;
    } else {
      projectId = `proj-${crypto.randomUUID()}`;
      await client.create({
        _id: projectId,
        _type: "apiProject",
        userId: user.id,
        name: "Default Project",
        slug: "default",
        rateLimitPerMin: 60,
        monthlyQuota: 10000,
        createdAt: new Date().toISOString(),
      });
    }
  }

  const keyId = `key-${crypto.randomUUID()}`;
  const { rawKey, keyPrefix, keySuffix, keyHash } = generateRawApiKey();
  const createdAt = new Date().toISOString();

  await client.create({
    _id: keyId,
    _type: "apiKey",
    projectId,
    userId: user.id,
    name,
    keyPrefix,
    keySuffix,
    keyHash,
    status: "active",
    requestCount: 0,
    lastUsedAt: null,
    revokedAt: null,
    createdAt,
  });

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
        createdAt,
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

  const client = getSanityServerClient();
  const existing = await client.fetch<{ _id: string } | null>(
    `*[_type == "apiKey" && _id == $id && userId == $userId][0]{ _id }`,
    { id: body.id, userId: user.id }
  );
  if (!existing) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  const revokedAt = new Date().toISOString();
  await client.patch(body.id).set({ status: "revoked", revokedAt }).commit();

  return NextResponse.json({ key: { id: body.id, status: "revoked", revokedAt } });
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

  const client = getSanityServerClient();
  const existing = await client.fetch<{ _id: string } | null>(
    `*[_type == "apiKey" && _id == $id && userId == $userId][0]{ _id }`,
    { id: keyId, userId: user.id }
  );
  if (!existing) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  await client.delete(keyId);
  return NextResponse.json({ deleted: true, id: keyId });
}
