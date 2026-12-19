import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "@/components/home/homepage.module.css";

const DIRECTORS = [
  { name: "Debendra Nath Nayak", role: "Director", since: "Oct 15, 2026" },
  { name: "Shabita Nayak", role: "Director", since: "Oct 15, 2026" },
  { name: "Shaikh Arsil", role: "Director", since: "Oct 15, 2026" },
];

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main>
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>About Keshab Skill Development Foundation</h2>
                <p>
                  Non-Profit Company incorporated on October 15, 2026 (CIN: U85221OD2026NPL055882, ROC Cuttack).
                </p>
              </div>
              <Link href="/inquire" className={styles.btnPrimary}>Contact Us</Link>
            </div>

            <div className={styles.practiceGrid}>
              <div className={styles.practiceMedia}>
                <img
                  src="/images/practice-classroom.jpg"
                  alt="KSDF practical training classroom"
                  width={560}
                  height={340}
                />
              </div>
              <div className={styles.card}>
                <span className={styles.tag}>Our Mission</span>
                <h3>Empower. Educate. Evolve.</h3>
                <p>
                  KSDF connects learners across Odisha with structured, hands-on
                  vocational training, tracked attendance, standardized assessments,
                  and QR-verifiable completion certificates.
                </p>
                <p>
                  <strong>Registered Office:</strong> At-Bidapada, PO-Sayedpur,
                  PS-Binjharpur, Jajpur, Odisha 755027, India.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.sectionAlt}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Board of Directors</h2>
                <p>Governance and leadership of KSDF.</p>
              </div>
            </div>
            <div className={styles.grid3}>
              {DIRECTORS.map((d) => (
                <article key={d.name} className={styles.card}>
                  <span className={styles.tag}>{d.role}</span>
                  <h3>{d.name}</h3>
                  <p>Appointed: {d.since}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
