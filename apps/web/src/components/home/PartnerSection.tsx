import Link from "next/link";
import styles from "./homepage.module.css";

export function PartnerSection() {
  return (
    <section className={styles.partnerSection}>
      <div className={`${styles.container} ${styles.partnerRow}`}>
        <div>
          <h2>Partner with us.</h2>
          <p>Work together to expand skill opportunities across Odisha.</p>
        </div>
        <Link href="/partnerships" className={styles.partnerBtn}>
          Partner with us →
        </Link>
      </div>
    </section>
  );
}
