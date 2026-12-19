"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface RegistrationRow {
  id: string;
  course_title: string;
  branch_name: string;
  status: string;
  created_at: string;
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

export function StudentApplicationsTab({
  registrations,
  courses,
  branches,
  apiBase,
  onRefresh,
}: StudentApplicationsTabProps) {
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [branchId, setBranchId] = useState(branches[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId || !branchId) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${apiBase}/api/v1/student/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId, branchId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback(data.error ?? "Could not submit application.");
        return;
      }
      setFeedback("Application submitted.");
      await onRefresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdraw(id: string) {
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/student/me/registrations/${id}/withdraw`, {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      setFeedback("Application withdrawn.");
      await onRefresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "Unable to withdraw application.");
    }
  }

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>My Applications</h3>
        {feedback && <p className={styles.muted}>{feedback}</p>}
        {registrations.length === 0 ? (
          <p className={styles.muted}>No applications yet.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Center</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((r) => (
                  <tr key={r.id}>
                    <td>{r.course_title}</td>
                    <td>{r.branch_name}</td>
                    <td><span className={styles.badge}>{r.status}</span></td>
                    <td>
                      {["pending", "waitlisted", "approved"].includes(r.status.toLowerCase()) ? (
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => handleWithdraw(r.id)}
                        >
                          Withdraw
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h3>Apply for a Course</h3>
        <form onSubmit={handleApply} style={{ display: "grid", gap: "0.75rem", maxWidth: "440px" }}>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className={styles.input}
          >
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className={styles.input}
          >
            <option value="">Select center</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <button type="submit" className={styles.btnPrimary} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </section>
    </div>
  );
}
