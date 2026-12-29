import styles from "../portal.module.css";
import type { AttendanceSummary } from "./StudentHomeTab";

export interface AttendanceRecordRow {
  id: string;
  enrollment_id: string;
  status: string;
  session_date: string | null;
  room: string | null;
  start_time: string | null;
  end_time: string | null;
  course_title: string;
  branch_name: string;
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

export function StudentAttendanceTab({
  summary,
  records,
  error,
  onRetry,
  onReportDiscrepancy,
}: {
  summary: AttendanceSummary;
  records: AttendanceRecordRow[];
  error: string | null;
  onRetry: () => void;
  onReportDiscrepancy: (subject: string, category: string) => void;
}) {
  return (
    <div className={styles.stack}>
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Attendance %</div>
          <div className={styles.kpiValue}>
            {summary.percentage !== null ? `${summary.percentage}%` : "—"}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Present / Late</div>
          <div className={styles.kpiValue}>{summary.present + summary.late}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Absent (of {summary.total})</div>
          <div className={styles.kpiValue}>{summary.absent}</div>
        </div>
      </div>

      <section className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <h3 style={{ margin: 0 }}>Attendance History</h3>
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() =>
              onReportDiscrepancy("Attendance Discrepancy Report", "attendance")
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
        ) : records.length === 0 ? (
          <p className={styles.muted}>No eligible sessions recorded yet.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Course</th>
                  <th>Centre</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((a) => (
                  <tr key={a.id}>
                    <td>{formatDate(a.session_date)}</td>
                    <td>{a.course_title}</td>
                    <td>{a.branch_name}</td>
                    <td>
                      {a.start_time
                        ? `${a.start_time}${a.end_time ? `–${a.end_time}` : ""}`
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          a.status === "absent" ? styles.badgeSaffron : ""
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
