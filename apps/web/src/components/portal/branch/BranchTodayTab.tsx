import styles from "../portal.module.css";

interface BranchTodayTabProps {
  roleLabel: string;
  branchName: string;
  pendingCount: number;
  batchesCount: number;
  onNavigate: (tab: string) => void;
  allowedTabs: string[];
}

export function BranchTodayTab({
  roleLabel,
  branchName,
  pendingCount,
  batchesCount,
  onNavigate,
  allowedTabs,
}: BranchTodayTabProps) {
  return (
    <div className={styles.stack}>
      <section className={styles.heroBanner}>
        <span className={styles.heroBadge}>{roleLabel} · {branchName}</span>
        <h2 className={styles.heroTitle}>Today&apos;s Branch Operations</h2>
        <p className={styles.heroDesc}>
          {pendingCount > 0
            ? `${pendingCount} pending registration(s) awaiting review or seat confirmation.`
            : "All admission queues are clear. Check batches or classroom attendance."}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
          {allowedTabs.includes("admissions") && (
            <button type="button" className={styles.btnAccent} onClick={() => onNavigate("admissions")}>
              <span>Admissions Queue</span>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
                arrow_forward
              </span>
            </button>
          )}
          {allowedTabs.includes("classroom") && (
            <button type="button" className={styles.btnGhostLight} onClick={() => onNavigate("classroom")}>
              Take Attendance
            </button>
          )}
        </div>
      </section>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Pending Admissions</div>
          <div className={styles.kpiValue}>{pendingCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Active Batches</div>
          <div className={styles.kpiValue}>{batchesCount}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Effective Role</div>
          <div className={styles.kpiValue} style={{ fontSize: "1.1rem" }}>{roleLabel}</div>
        </div>
      </div>
    </div>
  );
}
