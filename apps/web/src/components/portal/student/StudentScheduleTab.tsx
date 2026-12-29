"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface ScheduleSessionRow {
  id: string;
  enrollment_id: string;
  batch_id: string | null;
  session_date: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  status: string;
  status_note: string | null;
  course_title: string;
  branch_name: string;
  trainer_name: string | null;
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

export function StudentScheduleTab({
  upcoming,
  previous,
  error,
  onRetry,
}: {
  upcoming: ScheduleSessionRow[];
  previous: ScheduleSessionRow[];
  error: string | null;
  onRetry: () => void;
}) {
  const [view, setView] = useState<"upcoming" | "previous">("upcoming");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const baseList = view === "upcoming" ? upcoming : previous;
  const filtered =
    statusFilter === "all"
      ? baseList
      : baseList.filter((s) => s.status.toLowerCase() === statusFilter);

  return (
    <section className={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <h3 style={{ margin: 0 }}>Class Schedule</h3>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={view === "upcoming" ? styles.btnPrimary : styles.btnSecondary}
            onClick={() => setView("upcoming")}
          >
            Upcoming ({upcoming.length})
          </button>
          <button
            type="button"
            className={view === "previous" ? styles.btnPrimary : styles.btnSecondary}
            onClick={() => setView("previous")}
          >
            Previous ({previous.length})
          </button>
          <select
            aria-label="Filter schedule by status"
            className={styles.input}
            style={{ width: "auto", minWidth: "150px" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {error ? (
        <div role="alert">
          <p className={styles.muted}>{error}</p>
          <button type="button" className={styles.btnSecondary} onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <p className={styles.muted}>
          {view === "upcoming"
            ? "No upcoming classes match the selected filter."
            : "No previous classes recorded yet."}
        </p>
      ) : (
        <div className={styles.stack}>
          {filtered.map((s) => {
            const st = s.status.toLowerCase();
            return (
              <article key={s.id} className={styles.kpiCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <strong>{s.course_title}</strong>
                  <span
                    className={`${styles.badge} ${
                      st === "cancelled" || st === "rescheduled"
                        ? styles.badgeSaffron
                        : ""
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                  {formatDate(s.session_date)}
                  {s.start_time
                    ? ` · ${s.start_time}${s.end_time ? `–${s.end_time}` : ""}`
                    : ""}
                  {s.room ? ` · Room ${s.room}` : ""}
                </p>
                <p className={styles.muted} style={{ margin: "0.25rem 0 0" }}>
                  Centre: {s.branch_name}
                  {s.batch_id ? ` · Batch ${s.batch_id.slice(0, 8).toUpperCase()}` : ""}
                  {s.trainer_name ? ` · Trainer: ${s.trainer_name}` : ""}
                </p>
                {s.status_note && (
                  <p className={styles.muted} style={{ margin: "0.25rem 0 0", fontStyle: "italic" }}>
                    Note: {s.status_note}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
