"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "@/components/home/homepage.module.css";

type VerifiedCertificate = {
  code?: string;
  certificateNumber?: string;
  studentName?: string;
  recipientName?: string;
  courseTitle?: string;
  courseName?: string;
  branchName?: string;
  issuedAt?: string;
  issueDate?: string;
  status?: string;
  [key: string]: unknown;
};

export default function VerifyPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;

    setLoading(true);
    setChecked(false);
    setCertificate(null);
    setError(null);

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "";
      const res = await fetch(
        `${apiBase}/api/v1/public/verify/${encodeURIComponent(trimmed)}`
      );

      if (res.status === 404) {
        setCertificate(null);
        setChecked(true);
        return;
      }

      if (!res.ok) {
        setError(`Verification request failed (${res.status}).`);
        return;
      }

      const data = (await res.json()) as VerifiedCertificate & {
        certificate?: VerifiedCertificate;
        data?: VerifiedCertificate;
      };
      const cert = data?.certificate ?? data?.data ?? data;

      setCertificate(cert ?? null);
      setChecked(true);
    } catch {
      setError("Unable to reach the verification service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main>
        <section className={styles.section}>
          <div className={styles.container} style={{ maxWidth: "680px" }}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Verify a Certificate</h2>
                <p>
                  Enter the verification code printed on a KSDF completion
                  certificate.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.card}>
              <label htmlFor="cert-code" style={{ fontWeight: 600 }}>
                Certificate Verification Code
              </label>
              <input
                id="cert-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setChecked(false);
                }}
                placeholder="e.g. KSDF-2026-0001"
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "1rem",
                }}
              />
              <button type="submit" className={styles.btnPrimary} disabled={loading}>
                {loading ? "Verifying..." : "Verify Certificate"}
              </button>

              {error && (
                <p style={{ marginTop: "0.75rem", color: "#b91c1c" }}>
                  {error}
                </p>
              )}

              {checked && certificate && (() => {
                const statusLower = (certificate.status ?? "valid").toLowerCase();
                const isRevoked = statusLower === "revoked";
                const isReplaced = statusLower === "replaced";
                const bg = isRevoked ? "#fef2f2" : isReplaced ? "#fffbeb" : "#ecfdf5";
                const border = isRevoked ? "#fecaca" : isReplaced ? "#fde68a" : "#a7f3d0";
                const color = isRevoked ? "#991b1b" : isReplaced ? "#92400e" : "#065f46";
                const heading = isRevoked
                  ? "Certificate Revoked"
                  : isReplaced
                    ? "Certificate Replaced"
                    : "Certificate Verified";
                return (
                <div
                  style={{
                    marginTop: "1rem",
                    padding: "1rem",
                    borderRadius: "8px",
                    backgroundColor: bg,
                    border: `1px solid ${border}`,
                    color,
                  }}
                >
                  <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>
                    {heading}
                  </p>
                  <dl style={{ display: "grid", gap: "0.35rem", margin: 0 }}>
                    <div>
                      <strong>Code:</strong>{" "}
                      {certificate.certificateNumber ??
                        certificate.code ??
                        code.trim()}
                    </div>
                    {(certificate.studentName ?? certificate.recipientName) && (
                      <div>
                        <strong>Recipient:</strong>{" "}
                        {certificate.studentName ?? certificate.recipientName}
                      </div>
                    )}
                    {(certificate.courseTitle ?? certificate.courseName) && (
                      <div>
                        <strong>Course:</strong>{" "}
                        {certificate.courseTitle ?? certificate.courseName}
                      </div>
                    )}
                    {certificate.branchName && (
                      <div>
                        <strong>Branch:</strong> {certificate.branchName}
                      </div>
                    )}
                    {(certificate.issuedAt ?? certificate.issueDate) && (
                      <div>
                        <strong>Issued:</strong>{" "}
                        {certificate.issuedAt ?? certificate.issueDate}
                      </div>
                    )}
                    {certificate.status && (
                      <div>
                        <strong>Status:</strong> {certificate.status}
                      </div>
                    )}
                  </dl>
                </div>
                );
              })()}

              {checked && !certificate && (
                <p style={{ marginTop: "0.75rem", color: "#0f2744" }}>
                  No issued certificate found for <strong>{code.trim()}</strong>.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
