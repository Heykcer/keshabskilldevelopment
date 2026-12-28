import pg from "pg";
import { Sequelize } from "sequelize";

const globalForSequelize = globalThis as unknown as {
  sequelize?: Sequelize;
};

export function getSequelize(): Sequelize {
  if (globalForSequelize.sequelize) {
    return globalForSequelize.sequelize;
  }

  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    throw new Error("DATABASE_URL environment variable is required");
  }

  let databaseUrl = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    const mode = parsed.searchParams.get("sslmode");
    if (mode === "prefer" || mode === "require" || mode === "verify-ca") {
      parsed.searchParams.set("sslmode", "verify-full");
      databaseUrl = parsed.toString();
    }
  } catch {
    // Keep original string if not a standard URL
  }

  const useSsl =
    databaseUrl.includes("neon.tech") || databaseUrl.includes("sslmode=");

  const instance = new Sequelize(databaseUrl, {
    dialect: "postgres",
    dialectModule: pg,
    logging: false,
    dialectOptions: useSsl
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : undefined,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  });

  if (process.env.NODE_ENV !== "production") {
    globalForSequelize.sequelize = instance;
  }

  return instance;
}
