"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface PendingRegistration {
  id: string;
  student_email: string;
  course_title: string;
  branch_name: string;
  status: string;
}

export interface BatchRow {
  id: string;
  branch_id: string;
  course_id: string;
  course_title?: string;
  capacity: number;
  active: boolean;
}

export function BranchAdmissionsTab({
  registrations,
  batches,
  apiBase,
  onRefresh,
}: {
  registrations: PendingRegistration[];
  batches: BatchRow[];
  apiBase: string;
  onRefresh: () => Promise<void>;
}) {
  const [selectedBatch, setSelectedBatch] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleAdmit(regId: string) {
    const batchId = selectedBatch[regId] || batches[0]?.id;
    if (!batchId) {
      setFeedback("Create an active batch before admitting students.");
      return;
    }
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/admissions/admit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        registrationId: regId,
        batchId,
        requestKey: crypto.randomUUID(),
      }),
    });
    if (res.status === 201) {
      setFeedback("Seat confirmed and student admitted.");
      await onRefresh();
    } else if (res.status === 409) {
      setFeedback("Batch is full or inactive (409 Conflict).");
    } else {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "Admission failed.");
    }
  }

  return (
    <section className={styles.card}>
      <h3>Admissions Queue</h3>
      {feedback && <p className={styles.muted}>{feedback}</p>}
      {registrations.length === 0 ? (
        <p className={styles.muted}>No pending registrations.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Batch</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((r) => (
                <tr key={r.id}>
                  <td>{r.student_email}</td>
                  <td>{r.course_title}</td>
                  <td>
                    <select
                      aria-label={`Select batch for ${r.student_email}`}
                      className={styles.input}
                      value={selectedBatch[r.id] || batches[0]?.id || ""}
                      onChange={(e) =>
                        setSelectedBatch((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                    >
                      {batches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.course_title ?? b.id.slice(0, 8)} (Cap: {b.capacity})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.btnPrimary}
                      onClick={() => handleAdmit(r.id)}
                    >
                      Admit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
