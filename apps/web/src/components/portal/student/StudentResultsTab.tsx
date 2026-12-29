"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface ResultRow {
  id: string;
  enrollment_id: string;
  exam_title: string;
  exam_date: string | null;
  course_title: string;
  attempt_no: number;
  status: string;
  marks_obtained: number | string | null;
  maximum: number | string;
  is_absent: boolean;
  is_makeup: boolean;
  linked_attempt_id: string | null;
  result_outcome: string;
  review_status?: string | null;
  review_resolution_notes?: string | null;
}

function formatDate(d: string | null): string {
  if (!d) return "—";
  const parsed = new Date(d.includes("T") ? d : `${d}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentResultsTab({
  results,
  error,
  onRetry,
  onReportDiscrepancy,
}: {
  results: ResultRow[];
  error: string | null;
  onRetry: () => void;
  onReportDiscrepancy: (subject: string, category: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = results.find((r) => r.id === selectedId) ?? null;

  return (
    <section className={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <h3 style={{ margin: 0 }}>Published Results</h3>
        <button
          type="button"
          className={styles.btnSecondary}
          onClick={() =>
            onReportDiscrepancy("Exam Result Discrepancy / Review Request", "result")
          }
        >
          Report Discrepancy
        </button>
      </div>

      {error ? (
        <div role="alert">
          <p className={styles.muted}>{error}</p>
          <button type="button" className={styles.btnSecondary} onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : results.length === 0 ? (
        <p className={styles.muted}>No published exam results yet.</p>
      ) : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Course</th>
                  <th>Attempt</th>
                  <th>Score</th>
                  <th>Outcome</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => {
                  const score = r.is_absent
                    ? "Absent"
                    : r.marks_obtained !== null && r.marks_obtained !== undefined
                      ? `${r.marks_obtained} / ${r.maximum}`
                      : `Max ${r.maximum}`;
                  const outcome = (r.result_outcome || r.status).toUpperCase();
                  return (
                    <tr key={r.id}>
                      <td>{r.exam_title}</td>
                      <td>{r.course_title}</td>
                      <td>
                        #{r.attempt_no}
                        {r.is_makeup ? " (Makeup)" : ""}
                      </td>
                      <td style={{ fontVariantNumeric: "tabular-nums" }}>{score}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            r.is_absent || outcome === "FAIL"
                              ? styles.badgeSaffron
                              : ""
                          }`}
                        >
                          {outcome}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() =>
                            setSelectedId(selectedId === r.id ? null : r.id)
                          }
                        >
                          {selectedId === r.id ? "Hide" : "Details"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {selected && (
            <div className={styles.kpiCard} style={{ marginTop: "1rem" }}>
              <strong>{selected.exam_title}</strong>
              <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                Course: {selected.course_title} · Exam Date: {formatDate(selected.exam_date)} · Attempt #{selected.attempt_no}
                {selected.is_makeup ? " (Makeup exam)" : ""}
              </p>
              <p className={styles.muted} style={{ margin: "0.25rem 0 0" }}>
                Marks:{" "}
                {selected.is_absent
                  ? "Marked Absent (distinct from zero)"
                  : `${selected.marks_obtained ?? "—"} / ${selected.maximum}`}{" "}
                · Outcome: {selected.result_outcome.toUpperCase()} · Status: {selected.status}
              </p>
              {selected.review_status && (
                <p className={styles.muted} style={{ margin: "0.25rem 0 0" }}>
                  <strong>Review Status:</strong> {selected.review_status}
                  {selected.review_resolution_notes
                    ? ` — ${selected.review_resolution_notes}`
                    : ""}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
