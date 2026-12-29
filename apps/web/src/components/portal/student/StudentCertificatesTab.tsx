"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../portal.module.css";

export interface CertificateRow {
  id: string;
  enrollment: string;
  award_type: string;
  verification_code: string;
  status: string;
  digest: string | null;
  issued_at: string;
  revoked_reason: string | null;
  revoked_at: string | null;
  replaces: string | null;
  course_title: string;
  branch_name: string;
}

function formatDate(d: string): string {
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function StudentCertificatesTab({
  certificates,
  apiBase,
  error,
  onRetry,
}: {
  certificates: CertificateRow[];
  apiBase: string;
  error: string | null;
  onRetry: () => void;
}) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [dlError, setDlError] = useState<string | null>(null);

  async function handleDownloadPdf(cert: CertificateRow) {
    setDlError(null);
    setDownloadingId(cert.id);
    try {
      const res = await fetch(
        `${apiBase}/api/v1/student/me/certificates/${cert.id}/pdf`,
        { credentials: "include" }
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setDlError(d.error ?? "Unable to download certificate PDF.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `KSDF-Certificate-${cert.verification_code}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setDlError("Network error while downloading PDF. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section className={styles.card}>
      <h3>Certificates</h3>
      {dlError && (
        <p role="alert" style={{ color: "#93000a", fontWeight: 500, fontSize: "14px" }}>
          {dlError}
        </p>
      )}
      {error ? (
        <div role="alert">
          <p className={styles.muted}>{error}</p>
          <button type="button" className={styles.btnSecondary} onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : certificates.length === 0 ? (
        <p className={styles.muted}>No issued certificates yet.</p>
      ) : (
        <div className={styles.stack}>
          {certificates.map((cert) => {
            const st = cert.status.toLowerCase();
            return (
              <article key={cert.id} className={styles.kpiCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <strong>{cert.course_title}</strong>
                  <span
                    className={`${styles.badge} ${
                      st === "revoked" || st === "replaced" ? styles.badgeSaffron : ""
                    }`}
                  >
                    {cert.status}
                  </span>
                </div>
                <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                  <strong>Type:</strong> {cert.award_type} ·{" "}
                  <strong>Certificate No:</strong>{" "}
                  <code style={{ fontFamily: "Source Code Pro, monospace" }}>
                    {cert.verification_code}
                  </code>{" "}
                  · <strong>Issued:</strong> {formatDate(cert.issued_at)}
                </p>
                <p className={styles.muted} style={{ margin: "0.25rem 0 0" }}>
                  Centre: {cert.branch_name}
                </p>
                {st === "revoked" && (
                  <p style={{ margin: "0.4rem 0 0", color: "#93000a", fontSize: "13.5px", fontWeight: 500 }}>
                    This certificate has been revoked
                    {cert.revoked_reason ? `: ${cert.revoked_reason}` : "."}
                  </p>
                )}
                {st === "replaced" && (
                  <p style={{ margin: "0.4rem 0 0", color: "#964900", fontSize: "13.5px", fontWeight: 500 }}>
                    This certificate was replaced by a newer issued version.
                  </p>
                )}
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.85rem" }}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    disabled={downloadingId === cert.id}
                    onClick={() => handleDownloadPdf(cert)}
                  >
                    {downloadingId === cert.id ? "Generating PDF..." : "Download PDF"}
                  </button>
                  <Link
                    href={`/verify?code=${encodeURIComponent(cert.verification_code)}`}
                    className={styles.btnSecondary}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Verify Online
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
