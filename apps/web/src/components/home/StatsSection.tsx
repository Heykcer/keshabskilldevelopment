import styles from "./homepage.module.css";

export function StatsSection() {
  return (
    <section className={styles.sectionAlt}>
      <div className={styles.container}>
        <div className={styles.grid4}>
          <div className={styles.card}>
            <div className={styles.statValue}>3+</div>
            <div className={styles.statLabel}>Skill Tracks (Digital, Electronics, Business)</div>
          </div>
          <div className={styles.card}>
            <div className={styles.statValue}>100%</div>
            <div className={styles.statLabel}>Attendance &amp; Assessment Tracked</div>
          </div>
          <div className={styles.card}>
            <div className={styles.statValue}>QR</div>
            <div className={styles.statLabel}>Verifiable Completion Certificates</div>
          </div>
          <div className={styles.card}>
            <div className={styles.statValue}>HQ</div>
            <div className={styles.statLabel}>Standardized Curriculum &amp; Oversight</div>
          </div>
        </div>
      </div>
    </section>
  );
}
