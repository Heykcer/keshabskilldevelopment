import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";

export const inquiriesRouter = Router();

const createInquirySchema = z.object({
  enquiryType: z.enum(["Student", "Partner"]),
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 12;
      },
      { message: "Phone number must be 10 to 12 digits" }
    ),
  email: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal("")),
  district: z.enum(["Jajpur", "Cuttack", "Bhubaneswar"]),
  interest: z.string().trim().min(2).max(160),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

inquiriesRouter.post("/", async (req, res) => {
  const parsed = createInquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { enquiryType, fullName, phone, email, district, interest, message } =
    parsed.data;

  if (!pool) {
    res.status(503).json({ error: "Database is not configured" });
    return;
  }

  try {
    const result = await pool.query<{ id: string; created_at: string }>(
      `INSERT INTO inquiries (
        enquiry_type, full_name, phone, email, district, interest, message
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, created_at`,
      [
        enquiryType,
        fullName,
        phone,
        email || null,
        district,
        interest,
        message || null,
      ]
    );

    res.status(201).json({
      id: result.rows[0].id,
      status: "received",
      createdAt: result.rows[0].created_at,
    });
  } catch (err) {
    console.error("Failed to save inquiry:", err);
    res.status(500).json({ error: "Unable to submit enquiry right now" });
  }
});
