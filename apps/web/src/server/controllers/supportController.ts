import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { getAuthUser, getHqOrPortalAuthUser } from "@/server/auth/session";
import { initModels } from "@/server/db/models";
import { getSequelize } from "@/server/db/sequelize";

const uuidSchema = z.string().uuid();

const createTicketSchema = z.object({
  routing: z.enum(["hq_only", "branch"]),
  category: z
    .enum([
      "general",
      "profile",
      "application",
      "schedule",
      "attendance",
      "exam",
      "result",
      "certificate",
    ])
    .optional()
    .default("general"),
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(5).max(3000),
});

const replySchema = z.object({
  body: z.string().trim().min(2).max(2000),
});

export async function listSupportTickets(req: Request) {
  const auth = await getHqOrPortalAuthUser(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sequelize = getSequelize();
  try {
    if (auth.isHqSession) {
      const { Membership } = initModels();
      const memberships = await Membership.findAll({
        where: { account_id: auth.user.id, active: true },
        attributes: ["role"],
        raw: true,
      });
      const isHq = memberships.some(
        (m) => m.role.startsWith("hq_") || m.role === "admin"
      );
      if (!isHq) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const tickets = await sequelize.query(
        `SELECT t.id, t.reference_no, t.category, t.routing, t.subject, t.body,
                t.status, t.resolution_notes, t.resolved_at, t.branch_id,
                t.created_at, t.updated_at, a.email AS created_by_email,
                COALESCE(
                  (SELECT json_agg(
                    json_build_object(
                      'id', m.id,
                      'sender_role', m.sender_role,
                      'body', m.body,
                      'created_at', m.created_at
                    ) ORDER BY m.created_at ASC
                  )
                  FROM support_ticket_messages m WHERE m.ticket_id = t.id),
                  '[]'::json
                ) AS messages
         FROM support_tickets t
         JOIN accounts a ON a.id = t.created_by
         ORDER BY t.created_at DESC
         LIMIT 100`,
        { type: QueryTypes.SELECT }
      );
      return NextResponse.json({ tickets });
    }

    const tickets = await sequelize.query(
      `SELECT t.id, t.reference_no, t.category, t.routing, t.subject, t.body,
              t.status, t.resolution_notes, t.resolved_at, t.branch_id,
              t.created_at, t.updated_at,
              COALESCE(
                (SELECT json_agg(
                  json_build_object(
                    'id', m.id,
                    'sender_role', m.sender_role,
                    'body', m.body,
                    'created_at', m.created_at
                  ) ORDER BY m.created_at ASC
                )
                FROM support_ticket_messages m WHERE m.ticket_id = t.id),
                '[]'::json
              ) AS messages
       FROM support_tickets t
       WHERE t.created_by = $1
       ORDER BY t.created_at DESC
       LIMIT 50`,
      { bind: [auth.user.id], type: QueryTypes.SELECT }
    );
    return NextResponse.json({ tickets });
  } catch (err) {
    console.error("Failed to list support tickets:", err);
    return NextResponse.json(
      { error: "Unable to load support tickets right now." },
      { status: 500 }
    );
  }
}

export async function createSupportTicket(req: Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Please provide a subject (min 3 chars) and message (min 5 chars).",
      },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  try {
    const ticket = await sequelize.transaction(async (t) => {
      let branchId: string | null = null;
      if (parsed.data.routing === "branch") {
        const branchRows = await sequelize.query<{ branch_id: string }>(
          `SELECT e.branch_id
           FROM enrollments e
           JOIN registrations r ON r.id = e.registration_id
           WHERE r.account_id = $1
           ORDER BY e.created_at DESC
           LIMIT 1`,
          { bind: [user.id], type: QueryTypes.SELECT, transaction: t }
        );
        if (branchRows.length > 0) {
          branchId = branchRows[0].branch_id;
        } else {
          const regRows = await sequelize.query<{ branch_id: string }>(
            `SELECT branch_id
             FROM registrations
             WHERE account_id = $1
             ORDER BY created_at DESC
             LIMIT 1`,
            { bind: [user.id], type: QueryTypes.SELECT, transaction: t }
          );
          branchId = regRows[0]?.branch_id ?? null;
        }
      }

      const referenceNo = `KSDF-TKT-${crypto
        .randomBytes(4)
        .toString("hex")
        .toUpperCase()}`;

      const [created] = await sequelize.query<{
        id: string;
        reference_no: string;
        category: string;
        routing: string;
        subject: string;
        body: string;
        status: string;
        created_at: string;
      }>(
        `INSERT INTO support_tickets (created_by, routing, branch_id, category, reference_no, subject, body, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'open')
         RETURNING id, reference_no, category, routing, subject, body, status, created_at`,
        {
          bind: [
            user.id,
            parsed.data.routing,
            branchId,
            parsed.data.category,
            referenceNo,
            parsed.data.subject,
            parsed.data.body,
          ],
          type: QueryTypes.SELECT,
          transaction: t,
        }
      );

      await sequelize.query(
        `INSERT INTO support_ticket_messages (ticket_id, sender_id, sender_role, body)
         VALUES ($1, $2, 'student', $3)`,
        { bind: [created.id, user.id, parsed.data.body], transaction: t }
      );

      await sequelize.query(
        `INSERT INTO notifications (account_id, category, title, body, link_tab)
         VALUES ($1, 'support', $2, $3, 'help')`,
        {
          bind: [
            user.id,
            `Support ticket opened (${referenceNo})`,
            `We received your request: "${parsed.data.subject}".`,
          ],
          transaction: t,
        }
      );

      return created;
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    console.error("Failed to create support ticket:", err);
    return NextResponse.json(
      { error: "Unable to submit ticket right now." },
      { status: 500 }
    );
  }
}

export async function addSupportTicketReply(req: Request, ticketId: string) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!uuidSchema.safeParse(ticketId).success) {
    return NextResponse.json(
      { error: "Invalid ticket ID." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = replySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a reply message." },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  try {
    const outcome = await sequelize.transaction(async (t) => {
      const tickets = await sequelize.query<{ id: string; status: string }>(
        `SELECT id, status
         FROM support_tickets
         WHERE id = $1 AND created_by = $2
         FOR UPDATE`,
        { bind: [ticketId, user.id], type: QueryTypes.SELECT, transaction: t }
      );
      if (tickets.length === 0) return { kind: "not_found" as const };
      if (tickets[0].status === "closed") {
        return { kind: "closed" as const };
      }

      const [msg] = await sequelize.query(
        `INSERT INTO support_ticket_messages (ticket_id, sender_id, sender_role, body)
         VALUES ($1, $2, 'student', $3)
         RETURNING id, sender_role, body, created_at`,
        { bind: [ticketId, user.id, parsed.data.body], transaction: t }
      );

      await sequelize.query(
        `UPDATE support_tickets SET updated_at = now() WHERE id = $1`,
        { bind: [ticketId], transaction: t }
      );

      return { kind: "ok" as const, message: msg };
    });

    if (outcome.kind === "not_found") {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }
    if (outcome.kind === "closed") {
      return NextResponse.json(
        { error: "This ticket is closed and cannot receive replies." },
        { status: 409 }
      );
    }

    return NextResponse.json({ message: outcome.message }, { status: 201 });
  } catch (err) {
    console.error("Failed to reply to support ticket:", err);
    return NextResponse.json(
      { error: "Unable to post reply right now." },
      { status: 500 }
    );
  }
}
