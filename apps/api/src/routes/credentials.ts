import crypto from "node:crypto";
import { Router } from "express";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const credentialsRouter = Router();
credentialsRouter.use(requireAuth);

const issueSchema = z.object({
  enrollmentId: z.string().uuid(),
  awardType: z.string().trim().min(1).max(100),
});

const uuidSchema = z.string().uuid();

credentialsRouter.post("/issue", async (req, res) => {
  const parsed = issueSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request payload", details: parsed.error.flatten() });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  const { enrollmentId, awardType } = parsed.data;

  try {
    const enrollmentRes = await pool.query(
      `SELECT id FROM enrollments WHERE id = $1 LIMIT 1`,
      [enrollmentId],
    );

    if (enrollmentRes.rowCount === 0) {
      res.status(404).json({ error: "Enrollment not found" });
      return;
    }

    const verificationCode = `KSDF-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    const insertRes = await pool.query(
      `INSERT INTO certificates (enrollment, award_type, verification_code)
       VALUES ($1, $2, $3)
       RETURNING id, enrollment, award_type, verification_code, status, issued_at`,
      [enrollmentId, awardType, verificationCode],
    );

    res.status(201).json({ certificate: insertRes.rows[0] });
  } catch (err) {
    console.error("Failed to issue certificate:", err);
    res.status(500).json({ error: "Failed to issue certificate" });
  }
});

credentialsRouter.get("/:id/pdf", async (req, res) => {
  const idParsed = uuidSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: "Invalid certificate ID" });
    return;
  }

  if (!pool) {
    res.status(503).json({ error: "Database unavailable" });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT
         c.id,
         c.award_type,
         c.verification_code,
         c.status,
         c.issued_at,
         co.title AS course_title,
         b.name AS branch_name,
         a.email AS student_email
       FROM certificates c
       JOIN enrollments e ON e.id = c.enrollment
       JOIN courses co ON co.id = e.course_id
       JOIN branches b ON b.id = e.branch_id
       JOIN registrations r ON r.id = e.registration_id
       JOIN accounts a ON a.id = r.account_id
       WHERE c.id = $1
       LIMIT 1`,
      [idParsed.data],
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Certificate not found" });
      return;
    }

    const cert = result.rows[0];
    const qrBuffer = await QRCode.toBuffer(cert.verification_code, {
      type: "png",
      width: 140,
      margin: 1,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="certificate-${cert.verification_code}.pdf"`,
    );

    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 50 });
    doc.pipe(res);

    doc.fontSize(26).text("Keshab Skill Development Foundation", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(18).text(`Certificate of ${cert.award_type}`, { align: "center" });
    doc.moveDown(1.5);

    doc.fontSize(13).text(`Recipient: ${cert.student_email}`, { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(15).text(`Course: ${cert.course_title}`, { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Center: ${cert.branch_name}`, { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(11).text(`Issued At: ${new Date(cert.issued_at).toISOString().slice(0, 10)}`, {
      align: "center",
    });
    doc.text(`Status: ${cert.status}`, { align: "center" });
    doc.text(`Verification Code: ${cert.verification_code}`, { align: "center" });

    doc.moveDown(1.5);
    doc.image(qrBuffer, doc.page.width / 2 - 55, doc.y, { width: 110 });

    doc.end();
  } catch (err) {
    console.error("Failed to generate certificate PDF:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate certificate PDF" });
    }
  }
});
