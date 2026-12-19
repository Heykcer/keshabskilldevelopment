import "dotenv/config";
import cors from "cors";
import express from "express";
import { z } from "zod";
import { checkDatabase } from "./db.js";

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(4100),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
});

const env = envSchema.parse(process.env);
const app = express();

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/ready", async (_req, res) => {
  const db = await checkDatabase();
  if (!db.ok) {
    res.status(503).json({ status: "degraded", db: db.error });
    return;
  }
  res.json({ status: "ok", db: "connected" });
});

app.listen(env.API_PORT, () => {
  console.log(`KSDF API listening on http://localhost:${env.API_PORT}`);
});
