import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MotionReveal } from "@/components/home/MotionReveal";
import { GoldenHeroBand } from "@/components/public/GoldenHeroBand";
import { buildCmsMetadata, getPublishedCmsPage } from "@/server/cms/queries";
import homeStyles from "@/components/home/homepage.module.css";
import styles from "@/components/public/innerPages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCmsPage("about");
  return buildCmsMetadata(cms);
}

const PILLARS = [
  {
    icon: "precision_manufacturing",
    color: "#0b1f4d",
    title: "100% Lab-First Instruction",
    desc: "Learners build real web apps, wire solar inverters, solder sensor boards, and run Tally GST ledgers from week one.",
    delay: 0,
  },
  {
    icon: "supervisor_account",
    color: "#964900",
    title: "Practitioner Mentors",
    desc: "Small batch sizes ensure trainers guide every student through safety checks, debugging, and interview preparation.",
    delay: 70,
  },
  {
    icon: "verified",
    color: "#056e00",
    title: "Transparent Verification",
    desc: "Every graduate receives a tamper-evident, QR-verified KSDF completion certificate employers can check online.",
    delay: 130,
  },
];

export default async function AboutPage() {
  const cms = await getPublishedCmsPage("about");
  return (
    <div className={homeStyles.page}>
      <Navbar />
      <main className={homeStyles.main}>
        <GoldenHeroBand
          kicker={cms.heroKicker}
          title={
            <>
              {cms.heroTitle}{" "}
              {cms.heroHighlight ? (
                <span className={styles.saffron}>{cms.heroHighlight}</span>
              ) : null}
            </>
          }
          lead={cms.heroLead}
          aside={
            <div className={styles.heroStatCard}>
              <span className={styles.labelMonoTight} style={{ color: "#f58220" }}>
                Official Motto
              </span>
              <p
                className={styles.headlineMd}
                style={{ color: "#ffffff", marginTop: 4 }}
              >
                Empower · Educate · Evolve
              </p>
              <p
                className={styles.bodySm}
                style={{ color: "#dbe1ff", marginTop: 4 }}
              >
                {cms.contactHours}
              </p>
            </div>
          }
        />

        {/* MISSION & WORKSHOP STORY */}
        <section className={styles.sectionSurface}>
          <div className={styles.container}>
            <div className={styles.split12}>
              <MotionReveal variant="scale" className={`${styles.col6} ${styles.mediaFrame}`}>
                <img
                  src="/images/stitch/practical_workshop_wide.jpg"
                  alt="Students practicing electronics and solar installation in a KSDF workshop"
                  className={styles.mediaImg384}
                />
              </MotionReveal>

              <MotionReveal variant="up" delayMs={80} className={`${styles.col6} ${styles.copyStack}`}>
                <span className={styles.labelMono} style={{ color: "#964900" }}>
                  Our Purpose
                </span>
                <h2 className={styles.displayMd}>
                  Education That Goes Beyond the Classroom
                </h2>
                <p className={styles.bodyLg} style={{ color: "#45464f" }}>
                  Too many graduates leave college without touching the tools
                  employers use every day. At KSDF, every learner spends the
                  majority of batch hours at dedicated computer workstations, IoT
                  electronics benches, solar rooftop rigs, and mock retail
                  counters.
                </p>
                <div className={styles.statsRow3}>
                  <div>
                    <span className={styles.headlineMd}>3+</span>
                    <p
                      className={styles.bodySm}
                      style={{ color: "#45464f", marginTop: 2 }}
                    >
                      Core Skill Tracks
                    </p>
                  </div>
                  <div>
                    <span className={styles.headlineMd} style={{ color: "#964900" }}>
                      3
                    </span>
                    <p
                      className={styles.bodySm}
                      style={{ color: "#45464f", marginTop: 2 }}
                    >
                      Odisha Centers
                    </p>
                  </div>
                  <div>
                    <span className={styles.headlineMd} style={{ color: "#056e00" }}>
                      QR
                    </span>
                    <p
                      className={styles.bodySm}
                      style={{ color: "#45464f", marginTop: 2 }}
                    >
                      Verified Certificates
                    </p>
                  </div>
                </div>
              </MotionReveal>
            </div>
          </div>
        </section>

        {/* CORE PILLARS */}
        <section className={styles.sectionLow}>
          <div className={styles.container}>
            <MotionReveal variant="up">
              <div style={{ maxWidth: 672, display: "flex", flexDirection: "column", gap: 8 }}>
                <span className={styles.labelMono} style={{ color: "#964900" }}>
                  Institutional Pillars
                </span>
                <h2 className={styles.displayMd}>
                  How We Train &amp; Certify Learners
                </h2>
              </div>
            </MotionReveal>

            <div className={styles.pillarsGrid}>
              {PILLARS.map((pillar) => (
                <MotionReveal
                  key={pillar.title}
                  variant="up"
                  delayMs={pillar.delay}
                  className={styles.pillarCard}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 30, color: pillar.color }}
                    aria-hidden="true"
                  >
                    {pillar.icon}
                  </span>
                  <h3 className={styles.headlineSm}>{pillar.title}</h3>
                  <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                    {pillar.desc}
                  </p>
                </MotionReveal>
              ))}
            </div>
          </div>
        </section>

        {/* GOVERNANCE & PARTNERSHIPS */}
        <section className={styles.sectionWhite}>
          <div className={styles.container}>
            <div className={styles.split12}>
              <MotionReveal variant="up" className={`${styles.col7} ${styles.copyStack}`}>
                <span className={styles.labelMono} style={{ color: "#964900" }}>
                  Registered Non-Profit · Odisha
                </span>
                <h2 className={styles.headlineLg}>
                  Built on Public Accountability &amp; Employer Trust
                </h2>
                <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                  Keshab Skill Development Foundation operates as a registered
                  non-profit company (CIN: U85221OD2026NPL055882, ROC Cuttack)
                  headquartered at Bidapada, Jajpur. We collaborate with local
                  MSMEs, technical contractors, and community institutions to
                  keep training accessible.
                </p>
                <div className={styles.btnRow}>
                  <Link href="/partnerships" className={styles.btnNavy}>
                    <span>Partner With Us</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                  <Link href="/verify" className={styles.btnOutlineNavy}>
                    <span>Verify a Certificate</span>
                  </Link>
                </div>
              </MotionReveal>

              <MotionReveal
                variant="scale"
                delayMs={80}
                className={`${styles.col5} ${styles.mediaFrame}`}
              >
                <img
                  src="/images/stitch/about_classroom_lab.jpg"
                  alt="KSDF trainer mentoring students at a classroom lab table"
                  className={styles.mediaImg320}
                />
              </MotionReveal>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
