"use client";

import { useState } from "react";
import styles from "../portal.module.css";
import type { BatchRow } from "./BranchAdmissionsTab";

export function BranchClassroomTab({
  batches,
  apiBase,
}: {
  batches: BatchRow[];
  apiBase: string;
}) {
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!batchId) return;
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/branch/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ batchId, date, records: [] }),
    });
    if (res.ok) {
      setFeedback("Attendance session logged.");
    } else {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "Could not save attendance.");
    }
  }

  return (
    <section className={styles.card}>
      <h3>Classroom &amp; Attendance</h3>
      {feedback && <p className={styles.muted}>{feedback}</p>}
      <form onSubmit={handleSave} style={{ display: "grid", gap: "0.75rem", maxWidth: "420px" }}>
        <label htmlFor="att-batch" style={{ fontWeight: 600 }}>Batch</label>
        <select
          id="att-batch"
          className={styles.input}
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
        >
          <option value="">Select batch</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.course_title ?? b.id.slice(0, 8)}
            </option>
          ))}
        </select>
        <label htmlFor="att-date" style={{ fontWeight: 600 }}>Session Date</label>
        <input
          id="att-date"
          type="date"
          className={styles.input}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button type="submit" className={styles.btnPrimary}>Save Attendance</button>
      </form>
    </section>
  );
}
