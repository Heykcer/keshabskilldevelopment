import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { admissionsRouter } from "../src/routes/admissions.js";
import { authRouter } from "../src/routes/auth.js";
import { branchRouter } from "../src/routes/branch.js";
import { hqRouter } from "../src/routes/hq.js";
import { inquiriesRouter } from "../src/routes/inquiries.js";
import { studentRouter } from "../src/routes/student.js";

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/inquiries", inquiriesRouter);
  app.use("/api/v1/admissions", admissionsRouter);
  app.use("/api/v1/student", studentRouter);
  app.use("/api/v1/branch", branchRouter);
  app.use("/api/v1/hq", hqRouter);
  return app;
}

describe("API auth & validation guards", () => {
  const app = createTestApp();

  it("returns 401 for unauthenticated GET /api/v1/student/dashboard", async () => {
    const res = await request(app).get("/api/v1/student/dashboard");
    expect(res.status).toBe(401);
  });

  it("returns 401 for unauthenticated GET /api/v1/branch/dashboard", async () => {
    const res = await request(app).get("/api/v1/branch/dashboard");
    expect(res.status).toBe(401);
  });

  it("returns 401 for unauthenticated GET /api/v1/hq/dashboard", async () => {
    const res = await request(app).get("/api/v1/hq/dashboard");
    expect(res.status).toBe(401);
  });

  it("returns 401 for unauthenticated POST /api/v1/admissions/admit", async () => {
    const res = await request(app).post("/api/v1/admissions/admit").send({});
    expect(res.status).toBe(401);
  });
});
