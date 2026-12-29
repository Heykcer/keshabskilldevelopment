import styles from "../portal.module.css";

export interface HqOverviewStats {
  enrolled_students: number;
  open_leads: number;
  valid_certificates: number;
  total_audit_events: number;
}

export function HqOverviewTab({
  coursesCount,
  branchesCount,
  stats,
  onNavigate,
}: {
  coursesCount: number;
  branchesCount: number;
  stats: HqOverviewStats;
  onNavigate: (tab: string) => void;
}) {
  return (
    <div className={styles.stack}>
      <section className={styles.heroBanner}>
        <span className={styles.heroBadge}>Head Office · Governance</span>
        <h2 className={styles.heroTitle}>KSDF Central Operations</h2>
        <p className={styles.heroDesc}>
          Create courses and assign them to authorized branches, manage center
          status and admissions, inspect enrolled student records, issue
          verified credentials, and review audit logs.
        </p>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            marginTop: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className={styles.btnAccent}
            onClick={() => onNavigate("branches")}
          >
            <span>Branches &amp; Students</span>
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 18 }}
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>
          <button
            type="button"
            className={styles.btnGhostLight}
            onClick={() => onNavigate("courses")}
          >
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
          <div className={styles.kpiLabel}>Branches</div>
          <div className={styles.kpiValue}>{branchesCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Enrolled Students</div>
          <div className={styles.kpiValue}>{stats.enrolled_students}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Open Leads</div>
          <div className={styles.kpiValue}>{stats.open_leads}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Issued Certificates</div>
          <div className={styles.kpiValue}>{stats.valid_certificates}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Audit Events</div>
          <div className={styles.kpiValue}>{stats.total_audit_events}</div>
        </div>
      </div>
    </div>
  );
}
