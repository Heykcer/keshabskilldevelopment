import pg from "pg";
import { Sequelize } from "sequelize";

const globalForSequelize = globalThis as unknown as {
  sequelize?: Sequelize;
};

export function getSequelize(): Sequelize {
  if (globalForSequelize.sequelize) {
    return globalForSequelize.sequelize;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is required");
  }

  const useSsl =
    databaseUrl.includes("neon.tech") || databaseUrl.includes("sslmode=require");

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
