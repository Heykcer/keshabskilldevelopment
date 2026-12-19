import Link from "next/link";
import styles from "./Navbar.module.css";

export function Navbar() {
  return (
    <>
      <div className={styles.announcement}>
        Have a question about admissions?{" "}
        <Link href="/inquire">Talk to a counselor ↗</Link>
      </div>

      <header className={styles.header}>
        <div className={`${styles.container} ${styles.nav}`}>
          <Link href="/" className={styles.brand}>
            <img
              src="/images/ksdf-seal.png"
              alt="Keshab Skill Development Foundation seal"
              className={styles.brandSeal}
              width={52}
              height={52}
            />
            <span className={styles.brandDivider} aria-hidden="true" />
            <span className={styles.brandText}>
              Keshab Skill
              <br />
              Development
              <br />
              Foundation
            </span>
          </Link>

          <div className={styles.navRight}>
            <ul className={styles.navLinks}>
              <li><Link href="/courses">Courses</Link></li>
              <li><Link href="/centers">Centers</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/partnerships">Partner with us</Link></li>
            </ul>

            <Link href="/login" className={styles.signInBtn}>
              Sign in ↗
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
