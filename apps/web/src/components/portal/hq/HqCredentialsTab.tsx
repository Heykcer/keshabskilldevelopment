"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../portal.module.css";

interface CertRow {
  id: string;
  verification_code: string;
  award_type: string;
  status: string;
  issued_at: string;
  student_email: string;
  student_number: string | null;
  course_title: string;
  branch_name: string;
  revoked_reason: string | null;
}

interface JobRow {
  id: string;
  enrollment_id: string;
  award_type: string;
  status: string;
  created_at: string;
}

export function HqCredentialsTab({ apiBase }: { apiBase: string }) {
  const [enrollmentId, setEnrollmentId] = useState("");
  const [awardType, setAwardType] = useState("Completion");
  const [status, setStatus] = useState("");
  const [issuedCert, setIssuedCert] = useState<{
    id: string;
    verification_code: string;
  } | null>(null);
  const [certificates, setCertificates] = useState<CertRow[]>([]);
  const [jobs, setJobs] = useState<JobRow[]>([]);

  const loadList = useCallback(async () => {
    const res = await fetch(`${apiBase}/api/v1/credentials`, {
      credentials: "include",
    });
    if (res.ok) {
      const d = await res.json();
      setCertificates(d.certificates ?? []);
      setJobs(d.jobs ?? []);
    }
  }, [apiBase]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setStatus("");
    setIssuedCert(null);
    const res = await fetch(`${apiBase}/api/v1/academic-ops/credentials/issue`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollmentId: enrollmentId.trim(), awardType }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error ?? "Issuance blocked or failed.");
      await loadList();
      return;
    }
    setIssuedCert(data.certificate);
    setEnrollmentId("");
    setStatus(`Certificate issued: ${data.certificate.verification_code}`);
    await loadList();
  }

  async function handleRevoke(cert: CertRow) {
    const reason = window.prompt(
      `Enter revocation reason for ${cert.verification_code}:`
    );
    if (!reason || reason.trim().length < 3) return;
    const res = await fetch(`${apiBase}/api/v1/credentials/${cert.id}/revoke`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reason.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error ?? "Failed to revoke certificate.");
      return;
    }
    setStatus(`Revoked certificate ${cert.verification_code}.`);
    await loadList();
  }

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>Guarded Credential Issuance</h3>
        <p className={styles.muted}>
          Open re-evaluation reviews automatically block issuance even when a job
          is queued. Issued certificates include verification codes and SHA-256 digests.
        </p>
        <form
          onSubmit={handleIssue}
          style={{ display: "grid", gap: "0.75rem", maxWidth: "460px" }}
        >
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label htmlFor="cred-enrollment-id" className={styles.muted} style={{ fontWeight: 600 }}>
              Enrollment UUID
            </label>
            <input
              id="cred-enrollment-id"
              name="enrollmentId"
              required
              className={styles.input}
              placeholder="Enrollment UUID"
              value={enrollmentId}
              onChange={(e) => setEnrollmentId(e.target.value)}
            />
          </div>
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label htmlFor="cred-award-type" className={styles.muted} style={{ fontWeight: 600 }}>
              Award Type
            </label>
            <input
              id="cred-award-type"
              name="awardType"
              required
              className={styles.input}
              placeholder="Award type (e.g. Completion)"
              value={awardType}
              onChange={(e) => setAwardType(e.target.value)}
            />
          </div>
          <button type="submit" className={styles.btnPrimary}>
            Issue Certificate
          </button>
        </form>
        {status && (
          <p className={styles.muted} style={{ marginTop: "0.75rem", fontWeight: 600 }} role="status">
            {status}
          </p>
        )}
        {issuedCert && (
          <div style={{ marginTop: "0.75rem" }}>
            <a
              href={`${apiBase}/api/v1/credentials/${issuedCert.id}/pdf`}
              target="_blank"
              rel="noreferrer"
              className={styles.btnSecondary}
            >
              Open Printable Certificate
            </a>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h3>Issued Certificates</h3>
        {certificates.length === 0 ? (
          <p className={styles.muted}>No certificates issued yet.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Student</th>
                  <th>Course &amp; Branch</th>
                  <th>Award</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td><code>{cert.verification_code}</code></td>
                    <td>
                      <div>{cert.student_email}</div>
                      <span className={styles.muted}>{cert.student_number ?? "Pending"}</span>
                    </td>
                    <td>
                      <div>{cert.course_title}</div>
                      <span className={styles.muted}>{cert.branch_name}</span>
                    </td>
                    <td>{cert.award_type}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          cert.status !== "valid" ? styles.badgeSaffron : ""
                        }`}
                      >
                        {cert.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <a
                          href={`${apiBase}/api/v1/credentials/${cert.id}/pdf`}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.btnSecondary}
                        >
                          View
                        </a>
                        {cert.status === "valid" && (
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            onClick={() => handleRevoke(cert)}
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {jobs.length > 0 && (
        <section className={styles.card}>
          <h3>Blocked / Queued Issuance Jobs</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Enrollment</th>
                  <th>Award</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td><code>{j.enrollment_id.slice(0, 8)}</code></td>
                    <td>{j.award_type}</td>
                    <td><span className={`${styles.badge} ${styles.badgeSaffron}`}>{j.status}</span></td>
                    <td>{new Date(j.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
