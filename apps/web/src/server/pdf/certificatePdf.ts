import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

export interface CertificatePdfInput {
  verificationCode: string;
  awardType: string;
  recipientName: string;
  studentNumber: string | null;
  courseTitle: string;
  branchName: string;
  issuedAt: string;
  status: string;
  revokedReason: string | null;
  digest: string | null;
  verifyUrl: string;
}

function sanitizePdfText(value: string): string {
  // pdf-lib StandardFonts support WinAnsi only; replace common dashes/smart chars cleanly
  return value
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, "|")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

export async function generateCertificatePdf(
  input: CertificatePdfInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  // Landscape A4: 841.89 x 595.28 points
  const page = pdfDoc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  const navy = rgb(0.043, 0.122, 0.302); // #0b1f4d
  const saffron = rgb(0.961, 0.51, 0.125); // #f58220
  const emerald = rgb(0.02, 0.431, 0); // #056e00
  const ivory = rgb(1, 0.973, 0.949); // #fff8f2
  const muted = rgb(0.271, 0.275, 0.31); // #45464f
  const danger = rgb(0.729, 0.102, 0.102); // #ba1a1a

  // Ivory canvas background
  page.drawRectangle({ x: 0, y: 0, width, height, color: ivory });

  // Outer Navy frame + inner Saffron hairline border
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: navy,
    borderWidth: 4,
    color: rgb(1, 1, 1),
  });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: saffron,
    borderWidth: 1.5,
  });

  // Top tricolor bar
  page.drawRectangle({ x: 34, y: height - 42, width: (width - 68) * 0.62, height: 6, color: saffron });
  page.drawRectangle({
    x: 34 + (width - 68) * 0.62,
    y: height - 42,
    width: (width - 68) * 0.38,
    height: 6,
    color: emerald,
  });

  const drawCentered = (
    text: string,
    y: number,
    font: typeof fontSerif,
    size: number,
    color: ReturnType<typeof rgb>
  ) => {
    const clean = sanitizePdfText(text);
    const textWidth = font.widthOfTextAtSize(clean, size);
    page.drawText(clean, {
      x: (width - textWidth) / 2,
      y,
      font,
      size,
      color,
    });
  };

  drawCentered(
    "KESHAB SKILL DEVELOPMENT FOUNDATION",
    height - 92,
    fontSansBold,
    13,
    navy
  );
  drawCentered(
    "EMPOWER  |  EDUCATE  |  EVOLVE",
    height - 110,
    fontMono,
    9.5,
    saffron
  );

  drawCentered(
    `Certificate of ${input.awardType}`,
    height - 166,
    fontSerifBold,
    36,
    navy
  );

  drawCentered("This is to certify that", height - 212, fontSerif, 15, muted);

  drawCentered(input.recipientName, height - 262, fontSerifBold, 28, navy);

  // Signature line under recipient name
  page.drawLine({
    start: { x: 200, y: height - 274 },
    end: { x: width - 200, y: height - 274 },
    thickness: 1,
    color: rgb(0.77, 0.78, 0.82),
  });

  drawCentered(
    `Student ID: ${input.studentNumber ?? "Assigned upon enrollment"}`,
    height - 296,
    fontSans,
    11,
    muted
  );

  drawCentered(
    "has successfully completed the training program",
    height - 332,
    fontSerif,
    14,
    muted
  );

  drawCentered(input.courseTitle, height - 370, fontSansBold, 20, emerald);
  drawCentered(
    `at ${input.branchName}`,
    height - 396,
    fontSans,
    12,
    muted
  );

  const issuedDate = new Date(input.issuedAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Status banner if revoked or replaced
  const statusLower = input.status.toLowerCase();
  if (statusLower === "revoked" || statusLower === "replaced") {
    const label =
      statusLower === "revoked"
        ? `REVOKED${input.revokedReason ? ` - ${input.revokedReason}` : ""}`
        : "REPLACED BY A NEWER CERTIFICATE";
    const badgeColor = statusLower === "revoked" ? danger : saffron;
    page.drawRectangle({
      x: 160,
      y: height - 442,
      width: width - 320,
      height: 28,
      borderColor: badgeColor,
      borderWidth: 1.5,
      color: rgb(1, 0.96, 0.95),
    });
    drawCentered(label.slice(0, 72), height - 432, fontSansBold, 11, badgeColor);
  }

  // Bottom metadata left column
  page.drawText("Verification Code", {
    x: 64,
    y: 112,
    font: fontSansBold,
    size: 9.5,
    color: muted,
  });
  page.drawText(sanitizePdfText(input.verificationCode), {
    x: 64,
    y: 95,
    font: fontMono,
    size: 12,
    color: navy,
  });

  page.drawText("Date of Issue", {
    x: 64,
    y: 72,
    font: fontSansBold,
    size: 9.5,
    color: muted,
  });
  page.drawText(sanitizePdfText(issuedDate), {
    x: 64,
    y: 56,
    font: fontSans,
    size: 11,
    color: navy,
  });

  if (input.digest) {
    page.drawText("SHA-256 Integrity Digest:", {
      x: 260,
      y: 72,
      font: fontSansBold,
      size: 8.5,
      color: muted,
    });
    page.drawText(sanitizePdfText(input.digest.slice(0, 64)), {
      x: 260,
      y: 58,
      font: fontMono,
      size: 7.5,
      color: muted,
    });
  }

  // QR code on bottom-right linking to /verify
  const qrPngBuffer = await QRCode.toBuffer(input.verifyUrl, {
    type: "png",
    width: 240,
    margin: 1,
    color: { dark: "#0b1f4d", light: "#ffffff" },
  });
  const qrImage = await pdfDoc.embedPng(qrPngBuffer);
  page.drawImage(qrImage, {
    x: width - 150,
    y: 54,
    width: 86,
    height: 86,
  });
  page.drawText("Scan to verify", {
    x: width - 137,
    y: 44,
    font: fontSans,
    size: 8,
    color: muted,
  });

  return pdfDoc.save();
}
