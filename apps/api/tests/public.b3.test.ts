import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock("../src/db.js", () => ({
  pool: {
    query: mockQuery,
  },
}));

import { publicRouter } from "../src/routes/public.js";

describe("B3 · Public catalog & course detail", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/public", publicRouter);

  beforeEach(() => {
    mockQuery.mockReset();
  });

  it("returns published courses on GET /api/v1/public/courses", async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: "c-1", slug: "web-dev", title: "Web Development", created_at: "2026-01-01" }],
      rowCount: 1,
    });

    const res = await request(app).get("/api/v1/public/courses");
    expect(res.status).toBe(200);
    expect(res.body.courses).toHaveLength(1);
    expect(res.body.courses[0].slug).toBe("web-dev");
  });

  it("returns course detail on GET /api/v1/public/courses/:slug", async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: "c-1", slug: "web-dev", title: "Web Development", created_at: "2026-01-01" }],
      rowCount: 1,
    });

    const res = await request(app).get("/api/v1/public/courses/web-dev");
    expect(res.status).toBe(200);
    expect(res.body.course.slug).toBe("web-dev");
  });

  it("returns 404 when course slug is not found or unpublished", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const res = await request(app).get("/api/v1/public/courses/unpublished-course");
    expect(res.status).toBe(404);
  });

  it("returns certificate on GET /api/v1/public/verify/:code", async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          verification_code: "KSDF-2026-0001",
          award_type: "completion",
          status: "valid",
          issued_at: "2026-12-01T00:00:00Z",
          course_title: "Web Development",
          course_slug: "web-dev",
        },
      ],
      rowCount: 1,
    });

    const res = await request(app).get("/api/v1/public/verify/KSDF-2026-0001");
    expect(res.status).toBe(200);
    expect(res.body.certificate.verification_code).toBe("KSDF-2026-0001");
    expect(res.body.certificate.status).toBe("valid");
  });

  it("returns 404 for unknown verification code", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 });

    const res = await request(app).get("/api/v1/public/verify/UNKNOWN-CODE");
    expect(res.status).toBe(404);
  });
});
