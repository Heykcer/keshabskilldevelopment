import Link from "next/link";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <div className={styles.footerBrandTop}>
              <img
                src="/images/ksdf-seal.png"
                alt="Keshab Skill Development Foundation seal"
                width={44}
                height={44}
                className={styles.footerSeal}
              />
              <div>
                <h4>Keshab Skill Development Foundation</h4>
                <p className={styles.footerTagline}>Empower. Educate. Evolve.</p>
              </div>
            </div>
            <p>
              Registered Non-Profit Company (CIN: U85221OD2026NPL055882).
              At-Bidapada, PO-Sayedpur, PS-Binjharpur, Jajpur, Odisha 755027.
            </p>
          </div>
          <div>
            <h4>Programs</h4>
            <ul>
              <li><Link href="/courses">Course Catalog</Link></li>
              <li><Link href="/centers">Training Centers</Link></li>
              <li><Link href="/inquire">Student Inquiry</Link></li>
            </ul>
          </div>
          <div>
            <h4>Organization</h4>
            <ul>
              <li><Link href="/partnerships">Partner With Us</Link></li>
              <li><Link href="/verify">Verify Certificate</Link></li>
              <li><Link href="/login">Staff &amp; Student Portal</Link></li>
            </ul>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>© 2026 Keshab Skill Development Foundation</span>
          <span>ROC Cuttack · India</span>
        </div>
      </div>
    </footer>
  );
}
