import express from "express";
import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { requireAuth, signAccessToken } from "../src/middleware/auth.js";

describe("A1 · Session continuity (cookie + bearer)", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-characters-long";
  });

  const app = express();
  app.use(express.json());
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
});
