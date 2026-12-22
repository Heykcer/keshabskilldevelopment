import express from "express";
import request from "supertest";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { requireAuth, signAccessToken } from "../src/middleware/auth.js";

vi.mock("../src/db.js", () => ({
  pool: {
    query: vi.fn(async () => ({ rows: [], rowCount: 0 })),
  },
}));

import { authRouter } from "../src/routes/auth.js";

describe("A1 · Session continuity (cookie + bearer)", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-characters-long";
  });

  const app = express();
  app.use(express.json());
  app.use("/api/v1/auth", authRouter);
  app.get("/protected", requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  it("allows access with Authorization: Bearer token", async () => {
    const token = await signAccessToken({ id: "u-1", email: "student@ksdf.org" });
    const res = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: "u-1", email: "student@ksdf.org" });
  });

  it("allows access with ksdf_access_token cookie", async () => {
    const token = await signAccessToken({ id: "u-2", email: "branch@ksdf.org" });
    const res = await request(app)
      .get("/protected")
      .set("Cookie", [`ksdf_access_token=${token}`]);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: "u-2", email: "branch@ksdf.org" });
  });

  it("returns 401 when neither cookie nor bearer token is present", async () => {
    const res = await request(app).get("/protected");
    expect(res.status).toBe(401);
  });

  it("clears auth cookies on POST /api/v1/auth/logout", async () => {
    const res = await request(app).post("/api/v1/auth/logout").send({});
    expect(res.status).toBe(200);
    const setCookie = res.headers["set-cookie"] as unknown as string[] | undefined;
    expect(setCookie?.some((c) => c.startsWith("ksdf_access_token=;"))).toBe(true);
    expect(setCookie?.some((c) => c.startsWith("ksdf_refresh_token=;"))).toBe(true);
  });
});
