"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface ExamRow {
  id: string;
  enrollment_id: string;
  exam: string;
  title: string;
  exam_date: string | null;
  start_time: string | null;
  end_time: string | null;
  venue: string | null;
  instructions: string | null;
  exam_status: string;
  attempt_no: number;
  attempt_status: string;
  is_makeup: boolean;
  maximum: number;
  course_title: string;
  branch_name: string;
}

function formatDate(d: string | null): string {
  if (!d) return "Date TBA";
  const parsed = new Date(d.includes("T") ? d : `${d}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentExamsTab({
  upcoming,
  completed,
  error,
  onRetry,
}: {
  upcoming: ExamRow[];
  completed: ExamRow[];
  error: string | null;
  onRetry: () => void;
}) {
  const [view, setView] = useState<"upcoming" | "completed">("upcoming");
  const list = view === "upcoming" ? upcoming : completed;

  return (
    <section className={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <h3 style={{ margin: 0 }}>Exams</h3>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            className={view === "upcoming" ? styles.btnPrimary : styles.btnSecondary}
            onClick={() => setView("upcoming")}
          >
            Upcoming ({upcoming.length})
          </button>
          <button
            type="button"
            className={view === "completed" ? styles.btnPrimary : styles.btnSecondary}
            onClick={() => setView("completed")}
          >
            Completed ({completed.length})
          </button>
        </div>
      </div>

      {error ? (
        <div role="alert">
          <p className={styles.muted}>{error}</p>
          <button type="button" className={styles.btnSecondary} onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : list.length === 0 ? (
        <p className={styles.muted}>
          {view === "upcoming"
            ? "No upcoming exam windows scheduled yet."
            : "No completed exams recorded yet."}
        </p>
      ) : (
        <div className={styles.stack}>
          {list.map((ex) => (
            <article key={ex.id} className={styles.kpiCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <strong>
                  {ex.title}
                  {ex.is_makeup ? " (Makeup)" : ""}
                </strong>
                <span className={`${styles.badge} ${ex.exam_status === "cancelled" ? styles.badgeSaffron : ""}`}>
                  {ex.exam_status}
                </span>
              </div>
              <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                Course: {ex.course_title} · Attempt {ex.attempt_no} · Max Marks: {ex.maximum}
              </p>
              <p className={styles.muted} style={{ margin: "0.25rem 0 0" }}>
                {formatDate(ex.exam_date)}
                {ex.start_time
                  ? ` · ${ex.start_time}${ex.end_time ? `–${ex.end_time}` : ""}`
                  : ""}
                {ex.venue ? ` · Venue: ${ex.venue}` : ` · Centre: ${ex.branch_name}`}
              </p>
              {ex.instructions && (
                <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                  <strong>Instructions:</strong> {ex.instructions}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
