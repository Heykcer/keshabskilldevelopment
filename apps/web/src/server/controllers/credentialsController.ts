import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { QueryTypes } from "sequelize";
import { z } from "zod";
import { requireHqRoles, writeAuditEvent } from "@/server/auth/hqGuard";
import { getSequelize } from "@/server/db/sequelize";

const uuidSchema = z.string().uuid();

const issueSchema = z.object({
  enrollmentId: z.string().uuid(),
  awardType: z.string().trim().min(2).max(80).default("Completion"),
});

const revokeSchema = z.object({
  reason: z.string().trim().min(3).max(400),
});

const READ_ROLES = [
  "hq_admin",
  "hq_credentials",
  "hq_exams",
  "hq_auditor",
  "admin",
];
const ISSUE_ROLES = ["hq_admin", "hq_credentials", "admin"];

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generateVerificationCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KSDF-${year}-${suffix}`;
}

export async function listCredentials(req: Request) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  const sequelize = getSequelize();
  const [certificates, jobs] = await Promise.all([
    sequelize
      .query(
        `SELECT cert.id, cert.enrollment, cert.award_type, cert.verification_code,
                cert.status, cert.digest, cert.issued_at, cert.revoked_reason,
                a.email AS student_email, a.student_number,
                c.title AS course_title, b.name AS branch_name
         FROM certificates cert
         JOIN enrollments e ON e.id = cert.enrollment
         JOIN registrations r ON r.id = e.registration_id
         JOIN accounts a ON a.id = r.account_id
         JOIN courses c ON c.id = e.course_id
         JOIN branches b ON b.id = e.branch_id
         ORDER BY cert.issued_at DESC
         LIMIT 100`,
        { type: QueryTypes.SELECT }
      )
      .catch(() => []),
    sequelize
      .query(
        `SELECT cj.id, cj.enrollment_id, cj.award_type, cj.status, cj.created_at
         FROM credential_jobs cj
         WHERE cj.status IN ('blocked_review', 'queued', 'failed')
         ORDER BY cj.created_at DESC
         LIMIT 50`,
        { type: QueryTypes.SELECT }
      )
      .catch(() => []),
  ]);

  return NextResponse.json({ certificates, jobs });
}

export async function issueCredential(req: Request) {
  const guard = await requireHqRoles(req, ISSUE_ROLES);
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = issueSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid Enrollment UUID and award type." },
      { status: 400 }
    );
  }

  const { enrollmentId, awardType } = parsed.data;
  const sequelize = getSequelize();

  try {
    const outcome = await sequelize.transaction(async (t) => {
      const enrollments = await sequelize.query<{
        id: string;
        email: string;
        student_number: string | null;
        course_title: string;
        branch_name: string;
      }>(
        `SELECT e.id, a.email, a.student_number, c.title AS course_title, b.name AS branch_name
         FROM enrollments e
         JOIN registrations r ON r.id = e.registration_id
         JOIN accounts a ON a.id = r.account_id
         JOIN courses c ON c.id = e.course_id
         JOIN branches b ON b.id = e.branch_id
         WHERE e.id = :enrollmentId
         LIMIT 1`,
        { type: QueryTypes.SELECT, replacements: { enrollmentId }, transaction: t }
      );

      if (enrollments.length === 0) {
        return { kind: "not_found" as const };
      }
      const enr = enrollments[0];

      // T16: Open re-evaluation reviews block credential issuance even when queued
      const openReviews = await sequelize.query<{ id: string }>(
        `SELECT rr.id
         FROM result_reviews rr
         JOIN exam_attempts ea ON ea.id = rr.exam_attempt_id
         WHERE ea.enrollment = :enrollmentId AND rr.status = 'open'
         LIMIT 1`,
        { type: QueryTypes.SELECT, replacements: { enrollmentId }, transaction: t }
      );

      if (openReviews.length > 0) {
        await sequelize.query(
          `INSERT INTO credential_jobs (enrollment_id, award_type, status, requested_by)
           VALUES (:enrollmentId, :awardType, 'blocked_review', :actor)`,
          {
            replacements: {
              enrollmentId,
              awardType,
              actor: guard.user.id,
            },
            transaction: t,
          }
        );
        await writeAuditEvent({
          actor: guard.user.id,
          action: "credential.issue.blocked_review",
          target: enrollmentId,
          metadata: { awardType, reviewId: openReviews[0].id },
          transaction: t,
        });
        return { kind: "blocked_review" as const };
      }

      // Check existing valid certificate for same enrollment + award_type
      const existing = await sequelize.query<{
        id: string;
        verification_code: string;
      }>(
        `SELECT id, verification_code
         FROM certificates
         WHERE enrollment = :enrollmentId AND award_type = :awardType AND status = 'valid'
         LIMIT 1`,
        {
          type: QueryTypes.SELECT,
          replacements: { enrollmentId, awardType },
          transaction: t,
        }
      );
      if (existing.length > 0) {
        return { kind: "duplicate" as const, code: existing[0].verification_code };
      }

      const verificationCode = generateVerificationCode();
      const issuedAt = new Date().toISOString();
      const digest = crypto
        .createHash("sha256")
        .update(
          `${verificationCode}|${enr.id}|${enr.email}|${enr.course_title}|${awardType}|${issuedAt}`
        )
        .digest("hex");

      const [certificate] = await sequelize.query<{
        id: string;
        verification_code: string;
        digest: string;
        issued_at: string;
      }>(
        `INSERT INTO certificates (enrollment, award_type, verification_code, status, digest, issued_by, issued_at)
         VALUES (:enrollmentId, :awardType, :code, 'valid', :digest, :actor, :issuedAt)
         RETURNING id, verification_code, digest, issued_at`,
        {
          type: QueryTypes.SELECT,
          replacements: {
            enrollmentId,
            awardType,
            code: verificationCode,
            digest,
            actor: guard.user.id,
            issuedAt,
          },
          transaction: t,
        }
      );

      await sequelize.query(
        `INSERT INTO credential_jobs (enrollment_id, award_type, status, certificate_id, requested_by)
         VALUES (:enrollmentId, :awardType, 'issued', :certId, :actor)`,
        {
          replacements: {
            enrollmentId,
            awardType,
            certId: certificate.id,
            actor: guard.user.id,
          },
          transaction: t,
        }
      );

      await writeAuditEvent({
        actor: guard.user.id,
        action: "credential.issue",
        target: certificate.id,
        targetRef: verificationCode,
        metadata: { enrollmentId, awardType, digest },
        transaction: t,
      });

      return { kind: "issued" as const, certificate };
    });

    if (outcome.kind === "not_found") {
      return NextResponse.json(
        { error: "Enrollment not found." },
        { status: 404 }
      );
    }
    if (outcome.kind === "blocked_review") {
      return NextResponse.json(
        {
          error:
            "Issuance blocked: an open re-evaluation review exists for this enrollment.",
        },
        { status: 409 }
      );
    }
    if (outcome.kind === "duplicate") {
      return NextResponse.json(
        {
          error: `A valid certificate already exists for this award (${outcome.code}).`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { certificate: outcome.certificate },
      { status: 201 }
    );
  } catch (err) {
    console.error("Credential issuance error:", err);
    return NextResponse.json(
      { error: "Unable to issue credential right now." },
      { status: 500 }
    );
  }
}

export async function revokeCredential(req: Request, id: string) {
  const guard = await requireHqRoles(req, ISSUE_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid certificate ID." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = revokeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a revocation reason (min 3 characters)." },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const updated = await sequelize.query<{
    id: string;
    verification_code: string;
  }>(
    `UPDATE certificates
     SET status = 'revoked', revoked_reason = :reason, revoked_at = now()
     WHERE id = :id AND status = 'valid'
     RETURNING id, verification_code`,
    {
      type: QueryTypes.SELECT,
      replacements: { id, reason: parsed.data.reason },
    }
  );

  if (updated.length === 0) {
    return NextResponse.json(
      { error: "Certificate not found or already revoked." },
      { status: 404 }
    );
  }

  await writeAuditEvent({
    actor: guard.user.id,
    action: "credential.revoke",
    target: id,
    targetRef: updated[0].verification_code,
    metadata: { reason: parsed.data.reason },
  });

  return NextResponse.json({ ok: true, id, status: "revoked" });
}

export async function getCredentialDocument(req: Request, id: string) {
  const guard = await requireHqRoles(req, READ_ROLES);
  if (!guard.ok) return guard.response;

  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid certificate ID." },
      { status: 400 }
    );
  }

  const sequelize = getSequelize();
  const rows = await sequelize.query<{
    id: string;
    award_type: string;
    verification_code: string;
    status: string;
    digest: string | null;
    issued_at: string;
    revoked_reason: string | null;
    student_email: string;
    student_number: string | null;
    course_title: string;
    branch_name: string;
  }>(
    `SELECT cert.id, cert.award_type, cert.verification_code, cert.status,
            cert.digest, cert.issued_at, cert.revoked_reason,
            a.email AS student_email, a.student_number,
            c.title AS course_title, b.name AS branch_name
     FROM certificates cert
     JOIN enrollments e ON e.id = cert.enrollment
     JOIN registrations r ON r.id = e.registration_id
     JOIN accounts a ON a.id = r.account_id
     JOIN courses c ON c.id = e.course_id
     JOIN branches b ON b.id = e.branch_id
     WHERE cert.id = :id
     LIMIT 1`,
    { type: QueryTypes.SELECT, replacements: { id } }
  );

  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Certificate not found." },
      { status: 404 }
    );
  }

  const cert = rows[0];
  const issuedDate = new Date(cert.issued_at).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>KSDF Certificate — ${escapeHtml(cert.verification_code)}</title>
  <style>
    body { font-family: Georgia, serif; background: #faf8f2; color: #061c42; margin: 0; padding: 32px; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 8px double #0b1f4d; padding: 48px; box-sizing: border-box; position: relative; }
    .kicker { text-transform: uppercase; letter-spacing: 0.16em; font-family: sans-serif; font-size: 12px; color: #964900; font-weight: 700; }
    h1 { font-size: 34px; margin: 12px 0 8px; }
    .award { font-size: 20px; color: #00604d; font-weight: 700; margin-bottom: 28px; }
    .recipient { font-size: 26px; border-bottom: 1px solid #c5c6d0; display: inline-block; padding: 0 24px 6px; margin: 12px 0; }
    .meta { font-family: sans-serif; font-size: 13px; color: #45464f; margin-top: 32px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .digest { font-family: monospace; font-size: 11px; word-break: break-all; background: #f5ede1; padding: 10px 12px; border-radius: 6px; margin-top: 16px; }
    .revoked { color: #ba1a1a; border: 2px solid #ba1a1a; padding: 8px 14px; display: inline-block; font-family: sans-serif; font-weight: 700; text-transform: uppercase; margin-top: 12px; }
    .print-btn { font-family: sans-serif; background: #0b1f4d; color: #fff; border: 0; padding: 10px 18px; border-radius: 6px; cursor: pointer; margin-bottom: 16px; }
    @media print { .print-btn { display: none; } body { background: #fff; padding: 0; } }
  </style>
</head>
<body>
  <div style="max-width:820px;margin:0 auto;">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="kicker">Keshab Skill Development Foundation</div>
    <h1>Certificate of ${escapeHtml(cert.award_type)}</h1>
    <div class="award">${escapeHtml(cert.course_title)}</div>
    <p>This certifies that</p>
    <div class="recipient">${escapeHtml(cert.student_email)}</div>
    <p style="font-family:sans-serif;font-size:14px;">
      Student ID: <strong>${escapeHtml(cert.student_number ?? "Pending")}</strong> · Training Center: <strong>${escapeHtml(cert.branch_name)}</strong>
    </p>
    ${cert.status === "revoked" ? `<div class="revoked">REVOKED — ${escapeHtml(cert.revoked_reason ?? "Administrative action")}</div>` : ""}
    <div class="meta">
      <div><strong>Verification Code:</strong><br/><code>${escapeHtml(cert.verification_code)}</code></div>
      <div><strong>Issued Date:</strong><br/>${escapeHtml(issuedDate)}</div>
    </div>
    <div class="digest"><strong>SHA-256 Digest:</strong> ${escapeHtml(cert.digest ?? "N/A")}</div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
