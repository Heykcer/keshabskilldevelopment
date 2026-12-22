import express from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { signAccessToken } from "../src/middleware/auth.js";

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock("../src/db.js", () => ({
  pool: {
    query: mockQuery,
  },
}));

import { branchRouter } from "../src/routes/branch.js";
import { hqRouter } from "../src/routes/hq.js";

describe("A3 / E2 · Portal RBAC boundaries", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/branch", branchRouter);
  app.use("/api/v1/hq", hqRouter);

  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-characters-long";
  });

  beforeEach(() => {
    mockQuery.mockReset();
  });

  it("denies student access to GET /api/v1/branch/dashboard (403)", async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ role: "student", branch_id: null, active: true }],
      rowCount: 1,
    });
    const token = await signAccessToken({ id: "u-stu", email: "s@ksdf.org" });

    const res = await request(app)
      .get("/api/v1/branch/dashboard")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("denies student access to GET /api/v1/hq/dashboard (403)", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const token = await signAccessToken({ id: "u-stu", email: "s@ksdf.org" });

    const res = await request(app)
      .get("/api/v1/hq/dashboard")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("denies branch_manager access to GET /api/v1/hq/dashboard (403)", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const token = await signAccessToken({ id: "u-mgr", email: "mgr@ksdf.org" });

    const res = await request(app)
      .get("/api/v1/hq/dashboard")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("denies revoked staff access to GET /api/v1/branch/dashboard (403)", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const token = await signAccessToken({ id: "u-rev", email: "rev@ksdf.org" });

    const res = await request(app)
      .get("/api/v1/branch/dashboard")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
