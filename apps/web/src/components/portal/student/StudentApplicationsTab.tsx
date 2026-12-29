"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface RegistrationRow {
  id: string;
  reference_no?: string | null;
  course_title: string;
  branch_name: string;
  status: string;
  remarks?: string | null;
  created_at: string;
  updated_at?: string;
}

interface CourseOption {
  id: string;
  title: string;
}

interface BranchOption {
  id: string;
  name: string;
}

interface StudentApplicationsTabProps {
  registrations: RegistrationRow[];
  courses: CourseOption[];
  branches: BranchOption[];
  apiBase: string;
  onRefresh: () => Promise<void>;
}

function formatDate(d: string): string {
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentApplicationsTab({
  registrations,
  courses,
  branches,
  apiBase,
  onRefresh,
}: StudentApplicationsTabProps) {
  const [courseId, setCourseId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [confirmWithdrawId, setConfirmWithdrawId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const selectedReg = registrations.find((r) => r.id === selectedId) ?? null;

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId || !branchId) {
      setFeedback({ kind: "err", text: "Please select both a course and a training center." });
      return;
    }
    if (!consentGiven) {
      setFeedback({ kind: "err", text: "Please confirm your consent before submitting." });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${apiBase}/api/v1/student/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId, branchId, consentGiven }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ kind: "err", text: data.error ?? "Could not submit application." });
        return;
      }
      setCourseId("");
      setBranchId("");
      setConsentGiven(false);
      setFeedback({
        kind: "ok",
        text: `Application submitted${data.registration?.reference_no ? ` (Ref: ${data.registration.reference_no})` : ""}.`,
      });
      await onRefresh();
    } catch {
      setFeedback({ kind: "err", text: "Network error while submitting application. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdraw(id: string) {
    setFeedback(null);
    setWithdrawingId(id);
    try {
      const res = await fetch(`${apiBase}/api/v1/student/me/registrations/${id}/withdraw`, {
        method: "POST",
        credentials: "include",
      });
      setConfirmWithdrawId(null);
      if (res.ok) {
        setFeedback({ kind: "ok", text: "Application withdrawn." });
        await onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setFeedback({ kind: "err", text: data.error ?? "Unable to withdraw application." });
      }
    } catch {
      setConfirmWithdrawId(null);
      setFeedback({ kind: "err", text: "Network error while withdrawing application. Please try again." });
    } finally {
      setWithdrawingId(null);
    }
  }

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>My Applications</h3>
        {feedback && (
          <p
            role={feedback.kind === "err" ? "alert" : "status"}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              background: feedback.kind === "err" ? "#ffdad6" : "#cbffb8",
              color: feedback.kind === "err" ? "#93000a" : "#012200",
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            {feedback.text}
          </p>
        )}
        {registrations.length === 0 ? (
          <p className={styles.muted}>No applications yet.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Course</th>
                  <th>Centre</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((r) => {
                  const canWithdraw = ["pending", "waitlisted", "approved"].includes(
                    r.status.toLowerCase()
                  );
                  return (
                    <tr key={r.id}>
                      <td style={{ fontFamily: "Source Code Pro, monospace", fontSize: "12.5px" }}>
                        {r.reference_no ?? r.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td>{r.course_title}</td>
                      <td>{r.branch_name}</td>
                      <td>{formatDate(r.created_at)}</td>
                      <td>
                        <span className={styles.badge}>{r.status}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className={styles.btnSecondary}
                            onClick={() => setSelectedId(selectedId === r.id ? null : r.id)}
                          >
                            {selectedId === r.id ? "Hide" : "Details"}
                          </button>
                          {canWithdraw ? (
                            confirmWithdrawId === r.id ? (
                              <>
                                <button
                                  type="button"
                                  className={styles.btnPrimary}
                                  disabled={withdrawingId === r.id}
                                  onClick={() => handleWithdraw(r.id)}
                                >
                                  {withdrawingId === r.id ? "Withdrawing..." : "Confirm"}
                                </button>
                                <button
                                  type="button"
                                  className={styles.btnSecondary}
                                  disabled={withdrawingId === r.id}
                                  onClick={() => setConfirmWithdrawId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className={styles.btnSecondary}
                                onClick={() => setConfirmWithdrawId(r.id)}
                              >
                                Withdraw
                              </button>
                            )
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {selectedReg && (
          <div className={styles.kpiCard} style={{ marginTop: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
              <strong>{selectedReg.course_title}</strong>
              <span className={styles.badge}>{selectedReg.status}</span>
            </div>
            <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
              Ref: {selectedReg.reference_no ?? selectedReg.id} · Centre: {selectedReg.branch_name} · Submitted: {formatDate(selectedReg.created_at)}
            </p>
            {selectedReg.status.toLowerCase() === "approved" && (
              <p className={styles.muted} style={{ margin: "0.4rem 0 0", fontWeight: 500 }}>
                Your application is approved. Approval alone does not reserve a seat — your center will confirm a batch and seat.
              </p>
            )}
            <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
              <strong>Remarks:</strong> {selectedReg.remarks ?? "No remarks from the center yet."}
            </p>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h3>Apply for a Course</h3>
        <form onSubmit={handleApply} style={{ display: "grid", gap: "0.75rem", maxWidth: "460px" }}>
          <label htmlFor="apply-course" style={{ fontWeight: 600 }}>Course</label>
          <select
            id="apply-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className={styles.input}
            required
          >
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>

          <label htmlFor="apply-center" style={{ fontWeight: 600 }}>Training Center</label>
          <select
            id="apply-center"
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className={styles.input}
            required
          >
            <option value="">Select center</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <label style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", fontSize: "13.5px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              style={{ marginTop: "3px" }}
            />
            <span>I confirm my details are accurate and consent to KSDF processing this application.</span>
          </label>

          <button type="submit" className={styles.btnPrimary} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </section>
    </div>
  );
}
