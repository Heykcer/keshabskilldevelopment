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
const REG_1 = "44444444-4444-4444-8444-444444444444";
const COURSE_1 = "55555555-5555-4555-8555-555555555555";

describe("C2 · Admission repair (Awaiting Batch & idempotency)", () => {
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

  it("allows Awaiting Batch without batchId and consumes zero seats", async () => {
    mockQuery.mockImplementation(async (sql: string) => {
      if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") {
        return { rows: [], rowCount: 0 };
      }
      if (sql.includes("FROM memberships")) {
        return {
          rows: [{ role: "branch_manager", branch_id: BRANCH_A, active: true }],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM registrations")) {
        return {
          rows: [{ id: REG_1, branch_id: BRANCH_A, course_id: COURSE_1, status: "pending" }],
          rowCount: 1,
        };
      }
      if (sql.includes("INSERT INTO enrollments")) {
        return { rows: [{ id: "enr-await-1" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO admission_log")) {
        return { rows: [{ id: "log-await-1", created_at: "2026-12-22T00:00:00Z" }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    });

    const token = await signAccessToken({ id: "u-mgr-a", email: "mgra@ksdf.org" });
    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({
        registrationId: REG_1,
        awaitingBatch: true,
        requestKey: "req-await-1",
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("awaiting_batch");
    expect(res.body.placementId).toBeNull();
    expect(mockQuery.mock.calls.some(([s]) => String(s).includes("INSERT INTO placements"))).toBe(false);
  });

  it("returns existing admission on duplicate requestKey without consuming a second seat", async () => {
    mockQuery.mockImplementation(async (sql: string) => {
      if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") {
        return { rows: [], rowCount: 0 };
      }
      if (sql.includes("FROM admission_log")) {
        return {
          rows: [
            {
              id: "log-existing-1",
              enrollment_id: "enr-existing-1",
              batch_id: null,
              created_at: "2026-12-22T00:00:00Z",
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    });

    const token = await signAccessToken({ id: "u-mgr-a", email: "mgra@ksdf.org" });
    const res = await request(app)
      .post("/api/v1/admissions/admit")
      .set("Authorization", `Bearer ${token}`)
      .send({
        registrationId: REG_1,
        awaitingBatch: true,
        requestKey: "req-dup-1",
      });

    expect(res.status).toBe(200);
    expect(res.body.enrollmentId).toBe("enr-existing-1");
    expect(res.body.idempotentReplay).toBe(true);
    expect(mockQuery.mock.calls.some(([s]) => String(s).includes("INSERT INTO enrollments"))).toBe(false);
    expect(mockQuery.mock.calls.some(([s]) => String(s).includes("INSERT INTO placements"))).toBe(false);
  });
});
