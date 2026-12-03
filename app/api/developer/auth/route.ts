import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSanityServerClient } from "@/lib/sanity/client";
import {
  buildSessionCookieHeader,
  getSessionUser,
  hashPassword,
  signSessionToken,
  verifyPassword,
} from "@/lib/api/session";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user });
  } catch (err) {
    console.error("[SnapIMG Dev Auth] GET error:", err);
    return NextResponse.json({ user: null });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "login" | "register" | "logout";
      email?: string;
      password?: string;
      name?: string;
    };

    if (body.action === "logout") {
      const res = NextResponse.json({ ok: true });
      res.cookies.set(buildSessionCookieHeader("", true));
      return res;
    }

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const client = getSanityServerClient();

    if (body.action === "register") {
      const existing = await client.fetch<{ _id: string } | null>(
        `*[_type == "apiUser" && email == $email][0]{ _id }`,
        { email }
      );
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }

      const userId = `user-${crypto.randomUUID()}`;
      const projectId = `proj-${crypto.randomUUID()}`;
      const displayName = (body.name || email.split("@")[0]).trim().slice(0, 60);
      const passwordHash = hashPassword(password);
      const nowIso = new Date().toISOString();

      await client
        .transaction()
        .create({
          _id: userId,
          _type: "apiUser",
          email,
          name: displayName,
          passwordHash,
          createdAt: nowIso,
        })
        .create({
          _id: projectId,
          _type: "apiProject",
          userId,
          name: "Default Project",
          slug: "default",
          rateLimitPerMin: 60,
          monthlyQuota: 10000,
          createdAt: nowIso,
        })
        .commit();

      const sessionUser = { id: userId, email, name: displayName };
      const token = signSessionToken(sessionUser);
      const res = NextResponse.json({ user: sessionUser }, { status: 201 });
      res.cookies.set(buildSessionCookieHeader(token));
      return res;
    }

    // Login
    const row = await client.fetch<{
      _id: string;
      email: string;
      name: string;
      passwordHash: string;
    } | null>(
      `*[_type == "apiUser" && email == $email][0]{ _id, email, name, passwordHash }`,
      { email }
    );

    if (!row || !verifyPassword(password, row.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const sessionUser = {
      id: row._id,
      email: row.email,
      name: row.name,
    };
    const token = signSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(buildSessionCookieHeader(token));
    return res;
  } catch (err) {
    console.error("[SnapIMG Dev Auth] POST error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error && err.message.includes("SANITY_API_TOKEN")
            ? "Sanity API token is not configured. Set SANITY_API_TOKEN in environment variables."
            : "Authentication request failed.",
      },
      { status: 500 }
    );
  }
}
