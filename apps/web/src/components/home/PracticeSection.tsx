import Link from "next/link";
import { MotionReveal } from "./MotionReveal";
import styles from "./homepage.module.css";

export function PracticeSection() {
  return (
    <>
      {/* Beyond the Classroom — Dark Band */}
      <section id="about" className={styles.beyondSection}>
        <img
          src="/images/stitch/practical_workshop_wide.jpg"
          alt="Students soldering electronics and testing solar panels with an instructor in a KSDF workshop"
          className={styles.beyondBgImg}
        />
        <div className={styles.beyondOverlay} aria-hidden="true" />
        <div className={styles.container}>
          <div className={styles.beyondGrid}>
            <div className={styles.beyondContent}>
              <MotionReveal variant="up">
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <span className={styles.labelMono} style={{ color: "#f58220" }}>
                    Learning Philosophy · Beyond the Classroom
                  </span>
                  <h2 className={styles.displayLg} style={{ color: "#ffffff" }}>
                    Education That Goes Beyond the Classroom
                  </h2>
                  <p
                    className={styles.bodyLg}
                    style={{ color: "#dbe1ff", maxWidth: 672 }}
                  >
                    Instead of passive theory, every batch at Keshab Skill
                    Development Foundation combines structured instruction with
                    dedicated workbenches, computer workstations, solar rigs, and
                    mock retail counters—building real-world confidence.
                  </p>
                </div>
              </MotionReveal>

              <MotionReveal variant="up" delayMs={110}>
                <div className={styles.beyondStats}>
                  <div>
                    <span className={styles.headlineMd} style={{ color: "#f58220" }}>
                      3+
                    </span>
                    <p className={`${styles.bodySm} ${styles.beyondStatLabel}`}>
                      Core Skill Tracks across Odisha
                    </p>
                  </div>
                  <div>
                    <span className={styles.headlineMd} style={{ color: "#ffffff" }}>
                      100%
                    </span>
                    <p className={`${styles.bodySm} ${styles.beyondStatLabel}`}>
                      Hands-On Lab Practice
                    </p>
                  </div>
                  <div>
                    <span className={styles.headlineMd} style={{ color: "#cbffb8" }}>
                      QR-Verified
                    </span>
                    <p className={`${styles.bodySm} ${styles.beyondStatLabel}`}>
                      Completion Certificates
                    </p>
                  </div>
                </div>
              </MotionReveal>

              <MotionReveal variant="fade" delayMs={170}>
                <div style={{ paddingTop: 8 }}>
                  <Link href="/about" className={styles.beyondLink}>
                    <span>Read Our Mission</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </MotionReveal>
            </div>
          </div>
        </div>
      </section>

      {/* The KSDF Advantage — Asymmetric 5/7 Bento */}
      <section className={styles.advantageSection}>
        <div className={`${styles.container} ${styles.advantageInner}`}>
          <MotionReveal variant="up">
            <div className={styles.advantageHeader}>
              <div className={styles.advantageHeadingCol}>
                <span className={styles.labelMono} style={{ color: "#964900" }}>
                  The KSDF Advantage
                </span>
                <h2 className={styles.displayMd}>
                  Built Around Practical Mastery and Student Growth
                </h2>
              </div>
              <span className={styles.labelMonoTight} style={{ color: "#502400" }}>
                CIN U85221OD2026NPL055882
              </span>
            </div>
          </MotionReveal>

          <div className={styles.advantageGrid}>
            {/* Left col-span-5 mentorship card */}
            <MotionReveal
              variant="scale"
              className={styles.advantageMentorCard}
            >
              <img
                src="/images/stitch/about_classroom_lab.jpg"
                alt="Trainer mentoring students at a lab table"
                className={styles.advantageMentorImg}
              />
              <div className={styles.advantageMentorBody}>
                <span className={styles.labelMonoTight} style={{ color: "#964900" }}>
                  Mentorship
                </span>
                <h3 className={styles.headlineMd}>
                  Experienced Trainers &amp; Student Guidance
                </h3>
                <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                  Practitioners who guide every learner step-by-step from initial
                  course selection through lab safety checks and interview
                  readiness.
                </p>
              </div>
            </MotionReveal>

            {/* Right col-span-7 2x2 grid (shrinking organic delays) */}
            <div className={styles.advantageRightGrid}>
              <MotionReveal variant="up" delayMs={70} className={styles.advantageSmallCard}>
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 28, color: "#964900" }}
                  aria-hidden="true"
                >
                  build_circle
                </span>
                <div>
                  <h3 className={styles.titleMd}>Hands-on Learning in Real Labs</h3>
                  <p
                    className={styles.bodySm}
                    style={{ color: "#45464f", marginTop: 4 }}
                  >
                    Dedicated workstations, IoT workbenches, solar rigs, and mock
                    retail counters.
                  </p>
                </div>
              </MotionReveal>

              <MotionReveal variant="up" delayMs={120} className={styles.advantageSmallCard}>
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 28, color: "#056e00" }}
                  aria-hidden="true"
                >
                  trending_up
                </span>
                <div>
                  <h3 className={styles.titleMd}>Career-Focused Education</h3>
                  <p
                    className={styles.bodySm}
                    style={{ color: "#45464f", marginTop: 4 }}
                  >
                    Curricula aligned with Odisha employers for office, technical,
                    and MSME roles.
                  </p>
                </div>
              </MotionReveal>

              <MotionReveal variant="up" delayMs={160} className={styles.advantageSmallCard}>
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 28, color: "#0b1f4d" }}
                  aria-hidden="true"
                >
                  apartment
                </span>
                <div>
                  <h3 className={styles.titleMd}>Accessible Training Centers</h3>
                  <p
                    className={styles.bodySm}
                    style={{ color: "#45464f", marginTop: 4 }}
                  >
                    Morning and afternoon batches across Jajpur, Cuttack, and
                    Bhubaneswar.
                  </p>
                </div>
              </MotionReveal>

              <MotionReveal
                variant="up"
                delayMs={190}
                className={`${styles.advantageSmallCard} ${styles.advantageSmallCardNavy}`}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 28, color: "#f58220" }}
                  aria-hidden="true"
                >
                  view_timeline
                </span>
                <div>
                  <h3 className={styles.titleMd} style={{ color: "#ffffff" }}>
                    Structured Programs
                  </h3>
                  <p
                    className={styles.bodySm}
                    style={{ color: "#dbe1ff", marginTop: 4 }}
                  >
                    Clear 6-to-16 week syllabi with tracked attendance and
                    practical milestones.
                  </p>
                </div>
              </MotionReveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
