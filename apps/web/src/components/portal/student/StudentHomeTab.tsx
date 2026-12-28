import styles from "../portal.module.css";

interface StudentHomeTabProps {
  registrationsCount: number;
  enrollmentsCount: number;
  nextActionText: string;
  onNavigate: (tab: string) => void;
}

export function StudentHomeTab({
  registrationsCount,
  enrollmentsCount,
  nextActionText,
  onNavigate,
}: StudentHomeTabProps) {
  return (
    <div className={styles.stack}>
      <section className={styles.heroBanner}>
        <span className={styles.heroBadge}>What should I do next?</span>
        <h2 className={styles.heroTitle}>{nextActionText}</h2>
        <p className={styles.heroDesc}>
          {enrollmentsCount > 0
            ? "Your active enrollment is confirmed. Check your schedule or learning modules."
            : "Track your application status or apply for an upcoming skill batch."}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={styles.btnAccent}
            onClick={() => onNavigate(enrollmentsCount > 0 ? "schedule" : "applications")}
          >
            <span>{enrollmentsCount > 0 ? "View Schedule" : "Track Applications"}</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <button
            type="button"
            className={styles.btnGhostLight}
            onClick={() => onNavigate("learning")}
          >
            My Learning
          </button>
        </div>
      </section>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Applications</div>
          <div className={styles.kpiValue}>{registrationsCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Active Enrollments</div>
          <div className={styles.kpiValue}>{enrollmentsCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Certificates</div>
          <div className={styles.kpiValue}>QR Verified</div>
        </div>
      </div>
    </div>
  );
}
