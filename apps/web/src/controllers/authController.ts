import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { signAccessToken } from "@/lib/auth";
import { initModels } from "@/models";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(storedHash: string, password: string): boolean {
  if (!storedHash.startsWith("scrypt:")) return false;
  const [, salt, hex] = storedHash.split(":");
  if (!salt || !hex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

const ACCESS_TTL_SEC = 15 * 60;

function attachSessionCookie(res: NextResponse, accessToken: string) {
  res.cookies.set("ksdf_access_token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ACCESS_TTL_SEC,
  });
}

export async function login(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const { Account } = initModels();
  const account = await Account.findOne({ where: { email } });

  if (!account) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  if (account.status !== "active") {
    return NextResponse.json({ error: "Account is not active" }, { status: 403 });
  }

  const valid = verifyPassword(account.password_hash, parsed.data.password);
  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const accessToken = await signAccessToken({ id: account.id, email: account.email });
  const res = NextResponse.json({
    user: { id: account.id, email: account.email, status: account.status },
    accessToken,
  });
  attachSessionCookie(res, accessToken);
  return res;
}

export async function register(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const { Account, Membership } = initModels();

  try {
    const existing = await Account.findOne({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = hashPassword(parsed.data.password);
    const account = await Account.create({
      email,
      password_hash: passwordHash,
      status: "active",
    });

    await Membership.create({
      account_id: account.id,
      role: "student",
      active: true,
      status: "active",
    });

    const accessToken = await signAccessToken({ id: account.id, email: account.email });
    const res = NextResponse.json(
      {
        user: { id: account.id, email: account.email, status: account.status },
        accessToken,
      },
      { status: 201 }
    );
    attachSessionCookie(res, accessToken);
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to register" },
      { status: 500 }
    );
  }
}
