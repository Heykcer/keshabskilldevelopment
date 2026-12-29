import { QueryTypes } from "sequelize";
import { getSequelize } from "@/server/db/sequelize";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return req.headers.get("x-real-ip")?.trim().slice(0, 64) ?? "unknown";
}

export async function checkAuthRateLimit(params: {
  key: string;
  maxAttempts: number;
  windowSec: number;
  lockSec: number;
}): Promise<RateLimitResult> {
  const sequelize = getSequelize();
  try {
    const rows = await sequelize.query<{
      attempts: number;
      window_start: string;
      locked_until: string | null;
    }>(
      `SELECT attempts, window_start, locked_until
       FROM auth_rate_limits
       WHERE rate_key = :key
       LIMIT 1`,
      { type: QueryTypes.SELECT, replacements: { key: params.key } }
    );

    const nowMs = Date.now();
    if (rows.length > 0 && rows[0].locked_until) {
      const lockMs = new Date(rows[0].locked_until).getTime();
      if (lockMs > nowMs) {
        return {
          allowed: false,
          retryAfterSec: Math.ceil((lockMs - nowMs) / 1000),
        };
      }
    }

    const windowExpired =
      rows.length === 0 ||
      nowMs - new Date(rows[0].window_start).getTime() > params.windowSec * 1000;

    if (windowExpired) {
      await sequelize.query(
        `INSERT INTO auth_rate_limits (rate_key, window_start, attempts, locked_until)
         VALUES (:key, now(), 1, NULL)
         ON CONFLICT (rate_key)
         DO UPDATE SET window_start = now(), attempts = 1, locked_until = NULL`,
        { replacements: { key: params.key } }
      );
      return { allowed: true, retryAfterSec: 0 };
    }

    const nextAttempts = rows[0].attempts + 1;
    if (nextAttempts > params.maxAttempts) {
      await sequelize.query(
        `UPDATE auth_rate_limits
         SET attempts = :attempts,
             locked_until = now() + (:lockSec || ' seconds')::interval
         WHERE rate_key = :key`,
        {
          replacements: {
            key: params.key,
            attempts: nextAttempts,
            lockSec: String(params.lockSec),
          },
        }
      );
      return { allowed: false, retryAfterSec: params.lockSec };
    }

    await sequelize.query(
      `UPDATE auth_rate_limits SET attempts = :attempts WHERE rate_key = :key`,
      { replacements: { key: params.key, attempts: nextAttempts } }
    );
    return { allowed: true, retryAfterSec: 0 };
  } catch (err) {
    console.error("Rate limit check error:", err);
    return { allowed: true, retryAfterSec: 0 };
  }
}

export async function clearAuthRateLimit(key: string): Promise<void> {
  const sequelize = getSequelize();
  await sequelize
    .query(`DELETE FROM auth_rate_limits WHERE rate_key = :key`, {
      replacements: { key },
    })
    .catch(() => {});
}
