import styles from "../portal.module.css";

export function HqOverviewTab({
  coursesCount,
  branchesCount,
  auditCount,
  onNavigate,
}: {
  coursesCount: number;
  branchesCount: number;
  auditCount: number;
  onNavigate: (tab: string) => void;
}) {
  return (
    <div className={styles.stack}>
      <section className={styles.heroBanner}>
        <span className={styles.heroBadge}>Head Office · Governance</span>
        <h2 className={styles.heroTitle}>KSDF Central Operations</h2>
        <p className={styles.heroDesc}>
          Govern curriculum editions, monitor authorized branches and their
          enrolled students, issue QR-verified credentials, and review audit logs.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
          <button type="button" className={styles.btnAccent} onClick={() => onNavigate("branches")}>
            <span>View Branches &amp; Students</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <button type="button" className={styles.btnGhostLight} onClick={() => onNavigate("courses")}>
            Manage Courses
          </button>
        </div>
      </section>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Courses</div>
          <div className={styles.kpiValue}>{coursesCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Authorized Branches</div>
          <div className={styles.kpiValue}>{branchesCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Recent Audit Events</div>
          <div className={styles.kpiValue}>{auditCount}</div>
        </div>
      </div>
    </div>
  );
}
