import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getSql } from "@/lib/db";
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

    await ensureSchema();
    const sql = getSql();

    if (body.action === "register") {
      const existing = await sql`SELECT id FROM api_users WHERE email = ${email} LIMIT 1`;
      if (existing.length > 0) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }

      const userId = crypto.randomUUID();
      const projectId = crypto.randomUUID();
      const displayName = (body.name || email.split("@")[0]).trim().slice(0, 60);
      const passwordHash = hashPassword(password);

      await sql`
        INSERT INTO api_users (id, email, name, password_hash)
        VALUES (${userId}, ${email}, ${displayName}, ${passwordHash})
      `;

      await sql`
        INSERT INTO api_projects (id, user_id, name, slug, rate_limit_per_min, monthly_quota)
        VALUES (${projectId}, ${userId}, 'Default Project', 'default', 60, 10000)
      `;

      const sessionUser = { id: userId, email, name: displayName };
      const token = signSessionToken(sessionUser);
      const res = NextResponse.json({ user: sessionUser }, { status: 201 });
      res.cookies.set(buildSessionCookieHeader(token));
      return res;
    }

    // Login
    const rows = await sql`
      SELECT id, email, name, password_hash
      FROM api_users
      WHERE email = ${email}
      LIMIT 1
    `;

    if (rows.length === 0 || !verifyPassword(password, String(rows[0].password_hash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const sessionUser = {
      id: String(rows[0].id),
      email: String(rows[0].email),
      name: String(rows[0].name),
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
          err instanceof Error && err.message.includes("DATABASE_URL")
            ? "Database is not configured. Set DATABASE_URL in environment variables."
            : "Authentication request failed.",
      },
      { status: 500 }
    );
  }
}
