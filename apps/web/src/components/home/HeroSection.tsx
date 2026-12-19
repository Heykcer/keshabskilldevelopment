import Link from "next/link";
import styles from "./homepage.module.css";

export function HeroSection() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroOverlay} />
      <div className={`${styles.container} ${styles.heroContent}`}>
        <div className={styles.heroText}>
          <span className={styles.heroEyebrow}>Non-Profit Skill Initiative · Odisha</span>
          <h1 className={styles.heroTitle}>
            Make skills
            <br />
            <span className={styles.heroAccent}>your own.</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Practical classroom training, verified assessments, and recognized
            certificates across Odisha.
          </p>

          <div className={styles.heroActions}>
            <Link href="/courses" className={styles.heroPillBtn}>
              Explore courses ↗
            </Link>
            <Link href="/centers" className={styles.heroCenterLink}>
              Find a center →
            </Link>
          </div>

          <div className={styles.heroHighlights}>
            <span>✓ 3+ Skill Tracks</span>
            <span>✓ 100% Practical Labs</span>
            <span>✓ QR-Verified Certificates</span>
          </div>
        </div>
      </div>
    </section>
  );
}
