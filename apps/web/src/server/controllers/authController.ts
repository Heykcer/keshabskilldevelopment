import { NextResponse } from "next/server";
import { z } from "zod";
import {
  HQ_COOKIE_NAME,
  PORTAL_COOKIE_NAME,
  getAuthUser,
  getHqAuthUser,
  hashPassword,
  signAccessToken,
  signHqAccessToken,
  verifyPassword,
} from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const hqLoginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

const ACCESS_TTL_SEC = 15 * 60;
const HQ_ACCESS_TTL_SEC = 30 * 60;

function attachSessionCookie(res: NextResponse, accessToken: string) {
  res.cookies.set(PORTAL_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ACCESS_TTL_SEC,
  });
}

async function ensureEnvHqAdmin(email: string, password: string) {
  const envEmail = (
    process.env.HQ_ADMIN_EMAIL ??
    process.env.SUPERADMIN_EMAIL ??
    ""
  )
    .toLowerCase()
    .trim();
  const envPassword =
    process.env.HQ_ADMIN_PASSWORD ?? process.env.SUPERADMIN_PASSWORD ?? "";

  if (!envEmail || !envPassword || email !== envEmail) {
    return null;
  }
  if (password !== envPassword) {
    return null;
  }

  const { Account, Membership } = initModels();
  let account = await Account.findOne({ where: { email: envEmail } });
  if (!account) {
    account = await Account.create({
      email: envEmail,
      password_hash: hashPassword(envPassword),
      status: "active",
    });
  }

  const existingGrant = await Membership.findOne({
    where: { account_id: account.id, role: "hq_admin" },
  });
  if (!existingGrant) {
    await Membership.create({
      account_id: account.id,
      role: "hq_admin",
      branch_id: null,
      active: true,
    });
  } else if (!existingGrant.active) {
    return null; // Never silently reactivate a suspended grant
  }

  return account;
}

export async function login(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const { Account } = initModels();
  const account = await Account.findOne({ where: { email } });

  if (!account) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }
  if (account.status !== "active") {
    return NextResponse.json(
      { error: "Account is not active" },
      { status: 403 }
    );
  }

  const valid = verifyPassword(account.password_hash, parsed.data.password);
  if (!valid) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const accessToken = await signAccessToken({
    id: account.id,
    email: account.email,
  });
  const res = NextResponse.json({
    user: { id: account.id, email: account.email, status: account.status },
    accessToken,
  });
  attachSessionCookie(res, accessToken);
  return res;
}

export async function register(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const { Account, Membership } = initModels();

  try {
    const existing = await Account.findOne({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(parsed.data.password);
    const account = await Account.create({
      email,
      password_hash: passwordHash,
      status: "active",
    });

    await Membership.create({
      account_id: account.id,
      role: "student",
      active: true,
    });

    const accessToken = await signAccessToken({
      id: account.id,
      email: account.email,
    });
    const res = NextResponse.json(
      {
        user: { id: account.id, email: account.email, status: account.status },
        accessToken,
      },
      { status: 201 }
    );
    attachSessionCookie(res, accessToken);
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to register" },
      { status: 500 }
    );
  }
}

export async function logout() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PORTAL_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  res.cookies.set("ksdf_refresh_token", "", { path: "/", maxAge: 0 });
  return res;
}

export async function getMe(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let memberships: unknown[] = [];
  try {
    const { Membership } = initModels();
    memberships = await Membership.findAll({
      where: { account_id: user.id, active: true },
      attributes: ["id", "role", "branch_id"],
    });
  } catch (err) {
    console.error("Failed to load memberships in /auth/me:", err);
  }

  return NextResponse.json({ user, memberships });
}

export async function hqLogin(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = hqLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const { Account, Membership } = initModels();
    const sequelize = getSequelize();

    let account = await Account.findOne({ where: { email } });
    if (!account) {
      account = await ensureEnvHqAdmin(email, parsed.data.password);
    }

    if (!account) {
      return NextResponse.json(
        { error: "Invalid HQ credentials." },
        { status: 401 }
      );
    }

    if (account.status !== "active") {
      return NextResponse.json(
        { error: "HQ account is not active." },
        { status: 403 }
      );
    }

    const validPassword = verifyPassword(
      account.password_hash,
      parsed.data.password
    );
    if (!validPassword) {
      await sequelize
        .query(
          `INSERT INTO audit_events (actor, action, target)
           VALUES (:actor, 'hq.login.denied', :target)`,
          { replacements: { actor: account.id, target: account.id } }
        )
        .catch(() => {});
      return NextResponse.json(
        { error: "Invalid HQ credentials." },
        { status: 401 }
      );
    }

    // Ensure initial env HQ admin has its hq_admin grant if created earlier without it
    await ensureEnvHqAdmin(email, parsed.data.password);

    const memberships = await Membership.findAll({
      where: { account_id: account.id, active: true },
      attributes: ["role", "branch_id"],
      raw: true,
    });

    const hqRoles = memberships
      .filter((m) => m.role.startsWith("hq_") || m.role === "admin")
      .map((m) => m.role);

    if (hqRoles.length === 0) {
      await sequelize
        .query(
          `INSERT INTO audit_events (actor, action, target)
           VALUES (:actor, 'hq.login.forbidden', :target)`,
          { replacements: { actor: account.id, target: account.id } }
        )
        .catch(() => {});
      return NextResponse.json(
        { error: "This account does not have Head Office access." },
        { status: 403 }
      );
    }

    const accessToken = await signHqAccessToken({
      id: account.id,
      email: account.email,
    });

    await sequelize
      .query(
        `INSERT INTO audit_events (actor, action, target)
         VALUES (:actor, 'hq.login.success', :target)`,
        { replacements: { actor: account.id, target: account.id } }
      )
      .catch(() => {});

    const res = NextResponse.json({
      user: { id: account.id, email: account.email, roles: hqRoles },
    });
    res.cookies.set(HQ_COOKIE_NAME, accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: HQ_ACCESS_TTL_SEC,
    });
    return res;
  } catch (err) {
    console.error("[hq/login] error:", err);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "production"
            ? "Unable to sign in right now."
            : err instanceof Error
              ? err.message
              : "Unexpected login error.",
      },
      { status: 500 }
    );
  }
}

export async function hqLogout(req: Request) {
  const user = await getHqAuthUser(req);
  if (user) {
    const sequelize = getSequelize();
    await sequelize
      .query(
        `INSERT INTO audit_events (actor, action, target)
         VALUES (:actor, 'hq.logout', :target)`,
        { replacements: { actor: user.id, target: user.id } }
      )
      .catch(() => {});
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(HQ_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
