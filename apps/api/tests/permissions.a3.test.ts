import express from "express";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { signAccessToken } from "../src/middleware/auth.js";

const { mockQuery, mockRelease, mockConnect } = vi.hoisted(() => {
  const mockQuery = vi.fn();
  const mockRelease = vi.fn();
  const mockConnect = vi.fn(async () => ({
    query: mockQuery,
    release: mockRelease,
  }));
  return { mockQuery, mockRelease, mockConnect };
});

vi.mock("../src/db.js", () => ({
  pool: {
    connect: mockConnect,
    query: mockQuery,
  },
}));

import { admissionsRouter } from "../src/routes/admissions.js";

const BRANCH_A = "11111111-1111-4111-8111-111111111111";
const BRANCH_B = "22222222-2222-4222-8222-222222222222";
const BATCH_A = "33333333-3333-4333-8333-333333333333";
const REG_1 = "44444444-4444-4444-8444-444444444444";
const COURSE_1 = "55555555-5555-4555-8555-555555555555";

describe("A3 · Permissions & branch scope on admission approval", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/admissions", admissionsRouter);

  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-characters-long";
  });

  beforeEach(() => {
    mockQuery.mockReset();
    mockRelease.mockReset();
    mockConnect.mockClear();
  });

  function setupDbForRole(memberships: Array<{ role: string; branch_id: string | null; active: boolean }>) {
    mockQuery.mockImplementation(async (sql: string) => {
      if (sql.includes("FROM memberships")) {
        return { rows: memberships, rowCount: memberships.length };
      }
      if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") {
        return { rows: [], rowCount: 0 };
      }
      if (sql.includes("FROM batches")) {
        return {
          rows: [{ capacity: 30, active: true, branch_id: BRANCH_A, course_id: COURSE_1 }],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM placements")) {
        return { rows: [{ count: "5" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO enrollments")) {
        return { rows: [{ id: "enr-1" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO placements")) {
        return { rows: [{ id: "plc-1" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO admission_log")) {
        return { rows: [{ id: "log-1", created_at: "2026-12-22T00:00:00Z" }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    });
  }

  it("denies a student (403) and leaves records unchanged", async () => {
    setupDbForRole([{ role: "student", branch_id: null, active: true }]);
    const token = await signAccessToken({ id: "u-student", email: "s@ksdf.org" });

    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({ registrationId: REG_1, batchId: BATCH_A, requestKey: "req-1" });

    expect(res.status).toBe(403);
    expect(mockQuery.mock.calls.some(([s]) => String(s).includes("INSERT INTO enrollments"))).toBe(false);
  });

  it("denies a revoked staff account (403)", async () => {
    setupDbForRole([]); // active = true filter returns no active grants
    const token = await signAccessToken({ id: "u-revoked", email: "revoked@ksdf.org" });

    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({ registrationId: REG_1, batchId: BATCH_A, requestKey: "req-2" });

    expect(res.status).toBe(403);
    expect(mockQuery.mock.calls.some(([s]) => String(s).includes("INSERT INTO enrollments"))).toBe(false);
  });

  it("denies a branch manager from Branch B admitting into Branch A (403)", async () => {
    setupDbForRole([{ role: "branch_manager", branch_id: BRANCH_B, active: true }]);
    const token = await signAccessToken({ id: "u-mgr-b", email: "mgrb@ksdf.org" });

    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({ registrationId: REG_1, batchId: BATCH_A, requestKey: "req-3" });

    expect(res.status).toBe(403);
    expect(mockQuery.mock.calls.some(([s]) => String(s).includes("INSERT INTO enrollments"))).toBe(false);
  });

  it("allows a branch manager of Branch A to admit into Branch A (201)", async () => {
    setupDbForRole([{ role: "branch_manager", branch_id: BRANCH_A, active: true }]);
    const token = await signAccessToken({ id: "u-mgr-a", email: "mgra@ksdf.org" });

    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({ registrationId: REG_1, batchId: BATCH_A, requestKey: "req-4" });

    expect(res.status).toBe(201);
  });

  it("allows HQ admin to admit into Branch A (201)", async () => {
    setupDbForRole([{ role: "hq_admin", branch_id: null, active: true }]);
    const token = await signAccessToken({ id: "u-hq", email: "hq@ksdf.org" });

    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({ registrationId: REG_1, batchId: BATCH_A, requestKey: "req-5" });

    expect(res.status).toBe(201);
  });
});
