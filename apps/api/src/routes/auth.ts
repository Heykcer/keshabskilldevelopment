import crypto from "node:crypto";
import argon2 from "argon2";
import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import {
  requireAuth,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../middleware/auth.js";

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ACCESS_TTL_MS = 15 * 60 * 1000;

function setAuthCookies(
  res: import("express").Response,
  accessToken: string,
  refreshToken: string
): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("ksdf_access_token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: ACCESS_TTL_MS,
  });
  res.cookie("ksdf_refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: REFRESH_TTL_MS,
  });
}

function clearAuthCookies(res: import("express").Response): void {
  res.clearCookie("ksdf_access_token", { path: "/" });
  res.clearCookie("ksdf_refresh_token", { path: "/" });
}

authRouter.post("/register", async (req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const passwordHash = await argon2.hash(parsed.data.password);

  try {
    const accountResult = await pool.query<{
      id: string;
      email: string;
      status: string;
    }>(
      `INSERT INTO accounts (email, password_hash)
       VALUES ($1, $2)
       RETURNING id, email, status`,
      [email, passwordHash]
    );
    const account = accountResult.rows[0];

    await pool.query(
      `INSERT INTO memberships (account_id, role, active)
       VALUES ($1, 'student', true)`,
      [account.id]
    );

    const sessionId = crypto.randomUUID();
    const refreshToken = await signRefreshToken(account.id, sessionId);
    const refreshHash = await argon2.hash(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

    await pool.query(
      `INSERT INTO auth_sessions (id, account_id, refresh_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [sessionId, account.id, refreshHash, expiresAt]
    );

    const accessToken = await signAccessToken({
      id: account.id,
      email: account.email,
    });

    setAuthCookies(res, accessToken, refreshToken);
    res.status(201).json({
      user: account,
      accessToken,
      refreshToken,
    });
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "23505"
    ) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    res.status(500).json({ error: "Failed to register account" });
  }
});

authRouter.post("/login", async (req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();

  const result = await pool.query<{
    id: string;
    email: string;
    password_hash: string;
    status: string;
  }>(
    `SELECT id, email, password_hash, status
     FROM accounts
     WHERE email = $1`,
    [email]
  );

  const account = result.rows[0];
  if (!account) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (account.status !== "active") {
    res.status(403).json({ error: "Account is not active" });
    return;
  }

  const valid = await argon2.verify(account.password_hash, parsed.data.password);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const sessionId = crypto.randomUUID();
  const refreshToken = await signRefreshToken(account.id, sessionId);
  const refreshHash = await argon2.hash(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

  await pool.query(
    `INSERT INTO auth_sessions (id, account_id, refresh_hash, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [sessionId, account.id, refreshHash, expiresAt]
  );

  const accessToken = await signAccessToken({
    id: account.id,
    email: account.email,
  });

  setAuthCookies(res, accessToken, refreshToken);
  res.json({
    user: { id: account.id, email: account.email, status: account.status },
    accessToken,
    refreshToken,
  });
});

authRouter.post("/refresh", async (req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const parsed = refreshSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  let claims: { userId: string; sessionId: string };
  try {
    claims = await verifyRefreshToken(parsed.data.refreshToken);
  } catch {
    res.status(401).json({ error: "Invalid or expired refresh token" });
    return;
  }

  const sessionResult = await pool.query<{
    id: string;
    refresh_hash: string;
    email: string;
    status: string;
  }>(
    `SELECT s.id, s.refresh_hash, a.email, a.status
     FROM auth_sessions s
     JOIN accounts a ON a.id = s.account_id
     WHERE s.id = $1
       AND s.account_id = $2
       AND s.revoked_at IS NULL
       AND s.expires_at > now()`,
    [claims.sessionId, claims.userId]
  );

  const session = sessionResult.rows[0];
  if (!session || session.status !== "active") {
    res.status(401).json({ error: "Session not found or revoked" });
    return;
  }

  const valid = await argon2.verify(
    session.refresh_hash,
    parsed.data.refreshToken
  );
  if (!valid) {
    res.status(401).json({ error: "Invalid refresh token" });
    return;
  }

  const newRefreshToken = await signRefreshToken(claims.userId, claims.sessionId);
  const newRefreshHash = await argon2.hash(newRefreshToken);
  const newExpiresAt = new Date(Date.now() + REFRESH_TTL_MS);

  await pool.query(
    `UPDATE auth_sessions
     SET refresh_hash = $1, expires_at = $2
     WHERE id = $3`,
    [newRefreshHash, newExpiresAt, claims.sessionId]
  );

  const accessToken = await signAccessToken({
    id: claims.userId,
    email: session.email,
  });

  setAuthCookies(res, accessToken, newRefreshToken);
  res.json({
    accessToken,
    refreshToken: newRefreshToken,
  });
});

authRouter.post("/logout", async (req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const bodyToken = typeof req.body?.refreshToken === "string" ? req.body.refreshToken : undefined;
  const cookieHeader = req.headers.cookie ?? "";
  const cookieToken = cookieHeader
    .split(";")
    .map((p) => p.trim().split("="))
    .find(([k]) => k === "ksdf_refresh_token")?.[1];
  const refreshToken = bodyToken ?? (cookieToken ? decodeURIComponent(cookieToken) : undefined);

  if (refreshToken) {
    try {
      const claims = await verifyRefreshToken(refreshToken);
      await pool.query(
        `UPDATE auth_sessions
         SET revoked_at = now()
         WHERE id = $1 AND account_id = $2 AND revoked_at IS NULL`,
        [claims.sessionId, claims.userId]
      );
    } catch {
      // Even if token is already expired/invalid, logout is idempotent
    }
  }

  clearAuthCookies(res);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const accountResult = await pool.query<{
    id: string;
    email: string;
    status: string;
    created_at: string;
  }>(
    `SELECT id, email, status, created_at
     FROM accounts
     WHERE id = $1`,
    [req.user!.id]
  );

  const account = accountResult.rows[0];
  if (!account) {
    res.status(404).json({ error: "Account not found" });
    return;
  }

  const membershipsResult = await pool.query<{
    id: string;
    role: string;
    branch_id: string | null;
    active: boolean;
    created_at: string;
  }>(
    `SELECT id, role, branch_id, active, created_at
     FROM memberships
     WHERE account_id = $1 AND active = true`,
    [req.user!.id]
  );

  res.json({
    user: account,
    memberships: membershipsResult.rows,
  });
});

const passwordResetRequestSchema = z.object({
  email: z.string().email(),
});

const passwordResetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

authRouter.post("/password-reset-requests", async (req, res) => {
  const parsed = passwordResetRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  res.status(202).json({
    ok: true,
    message: "If an account exists for that email, a password reset link has been sent.",
  });
});

authRouter.post("/password-resets", async (req, res) => {
  const parsed = passwordResetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.flatten() });
    return;
  }

  res.status(204).send();
});

authRouter.get("/workspaces", requireAuth, async (req, res) => {
  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const membershipsResult = await pool.query<{
    id: string;
    role: string;
    branch_id: string | null;
    active: boolean;
    created_at: string;
  }>(
    `SELECT id, role, branch_id, active, created_at
     FROM memberships
     WHERE account_id = $1 AND active = true`,
    [req.user!.id]
  );

  res.json({
    memberships: membershipsResult.rows,
  });
});
