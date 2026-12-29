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
  let parsedUrl: URL | null = null;
  try {
    const parsed = new URL(rawUrl);
    const mode = parsed.searchParams.get("sslmode");
    if (mode === "prefer" || mode === "require" || mode === "verify-ca") {
      parsed.searchParams.set("sslmode", "verify-full");
      databaseUrl = parsed.toString();
    }
    parsedUrl = parsed;
  } catch {
    // Keep original string if not a standard URL
  }

  const useSsl =
    databaseUrl.includes("neon.tech") || databaseUrl.includes("sslmode=");

  const commonOptions = {
    dialect: "postgres" as const,
    dialectModule: pg,
    logging: false,
    dialectOptions: useSsl
      ? { ssl: { require: true, rejectUnauthorized: true } }
      : undefined,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  };

  // Pass explicit fields when URL parses cleanly to bypass Sequelize v6's legacy url.parse() (DEP0169 on Node 24)
  const instance = parsedUrl
    ? new Sequelize({
        ...commonOptions,
        database: decodeURIComponent(parsedUrl.pathname.replace(/^\//, "")),
        username: decodeURIComponent(parsedUrl.username),
        password: decodeURIComponent(parsedUrl.password),
        host: parsedUrl.hostname,
        port: parsedUrl.port ? Number.parseInt(parsedUrl.port, 10) : 5432,
      })
    : new Sequelize(databaseUrl, commonOptions);

  if (process.env.NODE_ENV !== "production") {
    globalForSequelize.sequelize = instance;
  }

  return instance;
}
