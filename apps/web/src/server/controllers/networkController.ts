import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import {
  ALL_HQ_ROLES,
  requireHqRoles,
  writeAuditEvent,
} from "@/server/auth/hqGuard";
import { getSequelize } from "@/server/db/sequelize";

const uuidSchema = z.string().uuid();

const reviewSchema = z.object({
  decision: z.enum(["approved", "returned", "rejected"]),
  expectedVersion: z.number().int().min(1),
  reviewNotes: z.string().max(500).optional(),
});

const WRITE_ROLES = ["hq_admin", "hq_operations", "admin"];

export async function listAgreements(req: Request) {
  const guard = await requireHqRoles(req, ALL_HQ_ROLES);
  if (!guard.ok) return guard.response;

  const sequelize = getSequelize();
  try {
    const agreements = await sequelize.query(
      `SELECT pa.id, pa.agreement_no, b.name AS branch_name, pa.status, pa.signed_at
       FROM partner_agreements pa
       LEFT JOIN branches b ON b.id = pa.branch_id
       ORDER BY pa.created_at DESC
       LIMIT 100`,
      { type: QueryTypes.SELECT }
    );

    return NextResponse.json({ agreements });
  } catch (err) {
    const code = (err as { original?: { code?: string } })?.original?.code;
    if (code === "42P01") {
      return NextResponse.json({ agreements: [] });
    }
    return NextResponse.json(
      { error: "Unable to load partner agreements" },
      { status: 500 }
    );
  }
}

export async function listPartnerApplications(req: Request) {
  const guard = await requireHqRoles(req, ALL_HQ_ROLES);
  if (!guard.ok) return guard.response;

  const sequelize = getSequelize();
  try {
    const applications = await sequelize.query(
      `SELECT fa.id, fa.location, fa.status, fa.version,
              fa.branch_id, fa.review_notes,
              COALESCE(c.name, 'Applicant') AS contact_name
       FROM franchise_applications fa
       LEFT JOIN crm_leads l ON l.id = fa.lead
       LEFT JOIN crm_contacts c ON c.id = l.contact
       ORDER BY fa.created_at DESC
       LIMIT 100`,
      { type: QueryTypes.SELECT }
    );

    return NextResponse.json({ applications });
  } catch (err) {
    const code = (err as { original?: { code?: string } })?.original?.code;
    if (code === "42P01") {
      return NextResponse.json({ applications: [] });
    }
    return NextResponse.json(
      { error: "Unable to load partner applications" },
      { status: 500 }
    );
  }
}

export async function reviewPartnerApplication(req: Request, id: string) {
  const guard = await requireHqRoles(req, WRITE_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid application ID." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid review payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  // T03: Approving a partner application NEVER auto-activates a branch.
  const updated = await sequelize.query<{
    id: string;
    status: string;
    version: number;
  }>(
    `UPDATE franchise_applications
     SET status = :decision,
         version = version + 1,
         reviewed_by = :actor,
         reviewed_at = now(),
         review_notes = COALESCE(:notes, review_notes)
     WHERE id = :id AND version = :expectedVersion
     RETURNING id, status, version`,
    {
      type: QueryTypes.SELECT,
      replacements: {
        id,
        decision: parsed.data.decision,
        expectedVersion: parsed.data.expectedVersion,
        actor: guard.user.id,
        notes: parsed.data.reviewNotes ?? null,
      },
    }
  );

  if (updated.length === 0) {
    return NextResponse.json(
      { error: "Application not found or version conflict." },
      { status: 409 }
    );
  }

  await writeAuditEvent({
    actor: guard.user.id,
    action: "partner.application.review",
    target: id,
    metadata: {
      decision: parsed.data.decision,
      reviewNotes: parsed.data.reviewNotes ?? null,
    },
  });

  return NextResponse.json({ application: updated[0] });
}
