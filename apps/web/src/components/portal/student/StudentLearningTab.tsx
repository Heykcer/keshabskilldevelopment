import styles from "../portal.module.css";
import type { DashboardEnrollment } from "./StudentHomeTab";

function formatDate(d: string): string {
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentLearningTab({
  enrollments,
}: {
  enrollments: DashboardEnrollment[];
}) {
  return (
    <section className={styles.card}>
      <h3>My Learning</h3>
      {enrollments.length === 0 ? (
        <p className={styles.muted}>
          No active enrollments yet. Once your center confirms your seat, your
          enrolled course details will appear here.
        </p>
      ) : (
        <div className={styles.stack}>
          {enrollments.map((e) => (
            <article key={e.id} className={styles.kpiCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <strong>{e.course_title}</strong>
                <span className={styles.badge}>
                  {e.status === "active" ? "Active" : "Awaiting Batch"}
                </span>
              </div>
              {e.course_description ? (
                <p className={styles.muted} style={{ margin: "0.5rem 0 0" }}>
                  {e.course_description}
                </p>
              ) : null}
              <p className={styles.muted} style={{ margin: "0.5rem 0 0" }}>
                <strong>Centre:</strong> {e.branch_name} ·{" "}
                <strong>Batch:</strong>{" "}
                {e.batch_id ? e.batch_id.slice(0, 8).toUpperCase() : "Pending"} ·{" "}
                <strong>Enrolled:</strong> {formatDate(e.enrolled_at)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
