import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "@/components/home/homepage.module.css";

export default function PartnershipsPage() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main>
        <section className={styles.partnerSection}>
          <div className={`${styles.container} ${styles.partnerRow}`}>
            <div>
              <h2>Partner with KSDF.</h2>
              <p>
                Open an authorized training center or collaborate on skill
                programs across Odisha.
              </p>
            </div>
            <Link href="/inquire" className={styles.partnerBtn}>
              Submit Partner Enquiry →
            </Link>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.grid3}>
              <article className={styles.card}>
                <span className={styles.tag}>01 · Apply</span>
                <h3>Franchise &amp; Center Onboarding</h3>
                <p>
                  Submit your location details and infrastructure readiness for
                  Head Office review.
                </p>
              </article>
              <article className={styles.card}>
                <span className={styles.tag}>02 · Curriculum</span>
                <h3>Standardized Syllabi &amp; Labs</h3>
                <p>
                  Deliver HQ-approved digital, electronics, and business tracks
                  with tracked attendance.
                </p>
              </article>
              <article className={styles.card}>
                <span className={styles.tag}>03 · Credentials</span>
                <h3>Verified Certification</h3>
                <p>
                  Learners receive QR-verifiable certificates issued through
                  KSDF&apos;s central registry.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
