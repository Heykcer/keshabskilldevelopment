import styles from "../portal.module.css";

export interface EnrollmentRow {
  id: string;
  course_title: string;
  branch_name: string;
  batch_id: string | null;
  enrolled_at: string;
}

export function StudentLearningTab({ enrollments }: { enrollments: EnrollmentRow[] }) {
  return (
    <section className={styles.card}>
      <h3>My Learning</h3>
      {enrollments.length === 0 ? (
        <p className={styles.muted}>
          No active enrollments yet. Once a branch confirms your seat, your course
          modules and topics will appear here.
        </p>
      ) : (
        <div className={styles.stack}>
          {enrollments.map((e) => (
            <div key={e.id} className={styles.kpiCard}>
              <strong>{e.course_title}</strong>
              <p className={styles.muted}>
                Center: {e.branch_name} · Batch: {e.batch_id ? "Assigned" : "Pending"}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
