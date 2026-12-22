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

import { studentRouter } from "../src/routes/student.js";

describe("D2 · Student results publication visibility", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/student", studentRouter);

  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-characters-long";
  });

  beforeEach(() => {
    mockQuery.mockReset();
  });

  it("filters out draft/unpublished exam results on GET /api/v1/student/me/results", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });
    const token = await signAccessToken({ id: "u-stu-1", email: "s@ksdf.org" });

    const res = await request(app)
      .get("/api/v1/student/me/results")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    const sql = String(mockQuery.mock.calls[0]?.[0] ?? "");
    expect(sql).toContain("ea.status = 'published'");
  });
});
