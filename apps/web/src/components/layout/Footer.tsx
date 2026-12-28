import Link from "next/link";
import styles from "@/components/home/homepage.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrandCol}>
            <div className={styles.footerBrandRow}>
              <img
                src="/images/stitch/company-original-logo-1df8b0.jpg"
                alt="Keshab Skill Development Foundation Logo"
                className={styles.footerLogo}
              />
              <div>
                <p className={styles.titleMd} style={{ color: "#ffffff" }}>
                  Keshab Skill Development Foundation
                </p>
                <p className={styles.labelMonoTight} style={{ color: "#f58220" }}>
                  Empower · Educate · Evolve
                </p>
              </div>
            </div>
            <p className={styles.bodySm} style={{ color: "#dbe1ff" }}>
              Registered Non-Profit Company (CIN: U85221OD2026NPL055882).
              At-Bidapada, PO-Sayedpur, PS-Binjharpur, Jajpur, Odisha 755027.
            </p>
          </div>

          <div className={styles.footerCol2}>
            <h3
              className={styles.labelLg}
              style={{ color: "#ffffff", margin: 0 }}
            >
              Courses
            </h3>
            <Link href="/courses" className={styles.footerLink}>
              Digital Track
            </Link>
            <Link href="/courses" className={styles.footerLink}>
              Electronics Track
            </Link>
            <Link href="/courses" className={styles.footerLink}>
              Business Track
            </Link>
            <Link href="/courses" className={styles.footerLink}>
              Full Catalog
            </Link>
          </div>

          <div className={styles.footerCol3}>
            <h3
              className={styles.labelLg}
              style={{ color: "#ffffff", margin: 0 }}
            >
              Training Centers
            </h3>
            <Link href="/centers" className={styles.footerLink}>
              Jajpur — Bidapada Flagship
            </Link>
            <Link href="/centers" className={styles.footerLink}>
              Cuttack — Link Road Hub
            </Link>
            <Link href="/centers" className={styles.footerLink}>
              Bhubaneswar — Saheed Nagar
            </Link>
          </div>

          <div className={styles.footerCol3}>
            <h3
              className={styles.labelLg}
              style={{ color: "#ffffff", margin: 0 }}
            >
              Important Services
            </h3>
            <Link href="/login" className={styles.footerLink}>
              Student &amp; Staff Portal
            </Link>
            <Link href="/verify" className={styles.footerLink}>
              Certificate Verification
            </Link>
            <Link href="/inquire" className={styles.footerLink}>
              Admission Enquiry
            </Link>
            <Link href="/partnerships" className={styles.footerLink}>
              Partner With Us
            </Link>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p className={styles.bodySm} style={{ color: "#dbe1ff" }}>
            © 2026 Keshab Skill Development Foundation · ROC Cuttack · India
          </p>
          <div className={styles.footerLegalLinks}>
            <Link href="/about" className={styles.footerLink}>
              Privacy Policy
            </Link>
            <Link href="/about" className={styles.footerLink}>
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
