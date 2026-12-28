import crypto from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

export interface AuthUser {
  id: string;
  email: string;
}

export const PORTAL_COOKIE_NAME = "ksdf_access_token";
export const HQ_COOKIE_NAME = "ksdf_hq_token";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(storedHash: string, password: string): boolean {
  if (!storedHash.startsWith("scrypt:")) return false;
  const [, salt, hex] = storedHash.split(":");
  if (!salt || !hex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  return (
    derived.length === expected.length &&
    crypto.timingSafeEqual(derived, expected)
  );
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters long");
  }
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(user: AuthUser): Promise<string> {
  return new SignJWT({ email: user.email, type: "access", scope: "portal" })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("ksdf-portal")
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getJwtSecret());
}

export async function signHqAccessToken(user: AuthUser): Promise<string> {
  return new SignJWT({ email: user.email, type: "access", scope: "hq" })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("ksdf-hq")
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getJwtSecret());
}

function extractCookie(
  cookieHeader: string | null,
  name: string
): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return undefined;
}

export async function getAuthUser(req: Request): Promise<AuthUser | null> {
  const authHeader = req.headers.get("authorization");
  let token: string | undefined;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7);
  } else {
    token = extractCookie(req.headers.get("cookie"), PORTAL_COOKIE_NAME);
  }

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    if (
      payload.type !== "access" ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export async function getHqAuthUser(req: Request): Promise<AuthUser | null> {
  const authHeader = req.headers.get("authorization");
  let token: string | undefined;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7);
  } else {
    token = extractCookie(req.headers.get("cookie"), HQ_COOKIE_NAME);
  }

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      audience: "ksdf-hq",
    });
    if (
      payload.type !== "access" ||
      payload.scope !== "hq" ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export async function getHqOrPortalAuthUser(
  req: Request
): Promise<{ user: AuthUser; isHqSession: boolean } | null> {
  const hqUser = await getHqAuthUser(req);
  if (hqUser) return { user: hqUser, isHqSession: true };
  const portalUser = await getAuthUser(req);
  if (portalUser) return { user: portalUser, isHqSession: false };
  return null;
}
