import Link from "next/link";
import { MotionReveal } from "./MotionReveal";
import styles from "./homepage.module.css";

export function CentersSection() {
  return (
    <section id="centers" className={styles.centersSection}>
      <div className={`${styles.container} ${styles.centersInner}`}>
        <MotionReveal variant="up">
          <div className={styles.centersHeader}>
            <div className={styles.journeyHeadingCol}>
              <span className={styles.labelMono} style={{ color: "#964900" }}>
                Authorized Odisha Campuses
              </span>
              <h2 className={styles.displayMd}>Training Centers Across Odisha</h2>
            </div>
            <Link href="/centers" className={styles.cardArrowLink}>
              <span>All Centers</span>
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

        <div className={styles.centersGrid}>
          {/* Left flagship card */}
          <MotionReveal
            variant="scale"
            delayMs={50}
            className={styles.centerFlagshipCard}
          >
            <div className={styles.centerFlagshipImgWrap}>
              <img
                src="/images/stitch/center_jajpur_campus.jpg"
                alt="KSDF Bidapada Flagship Center interior in Jajpur, Odisha"
                className={styles.centerFlagshipImg}
              />
              <span className={styles.centerStatusBadge}>Admissions Open</span>
            </div>
            <div className={styles.centerFlagshipBody}>
              <div className={styles.courseCardCopy}>
                <h3 className={styles.headlineMd}>
                  KSDF Bidapada Flagship Center
                </h3>
                <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                  At-Bidapada, PO-Sayedpur, PS-Binjharpur, Jajpur, Odisha 755027
                </p>
                <p
                  className={styles.bodySm}
                  style={{ color: "#45464f", paddingTop: 4 }}
                >
                  40-Seat Computer Lab · Electronics &amp; IoT Workbench · Solar
                  Rooftop Rig
                </p>
              </div>
              <footer className={styles.centerFlagshipFooter}>
                <span
                  className={styles.labelMonoTight}
                  style={{ color: "#0b1f4d" }}
                >
                  +91 6728 240 112
                </span>
                <Link href="/centers" className={styles.cardArrowLink}>
                  <span>View Center</span>
                  <span
                    className={`material-symbols-outlined ${styles.arrowIcon}`}
                    style={{ fontSize: 18 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </footer>
            </div>
          </MotionReveal>

          {/* Right stacked cards */}
          <div className={styles.centerRightStack}>
            <MotionReveal
              variant="up"
              delayMs={110}
              className={styles.centerSubCard}
            >
              <div className={styles.courseCardCopy}>
                <div className={styles.courseCardTopMeta}>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#964900" }}
                  >
                    Cuttack
                  </span>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#0b1f4d" }}
                  >
                    Upcoming Batch
                  </span>
                </div>
                <h3 className={styles.headlineSm}>KSDF Cuttack Skill Hub</h3>
                <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                  Plot 42, Link Road, Near Badambadi Bus Stand, Cuttack, Odisha
                  753012
                </p>
                <p className={styles.bodySm} style={{ color: "#45464f" }}>
                  Digital &amp; Tally Lab · Placement Cell · Smart Classroom
                </p>
              </div>
              <footer className={styles.centerSubFooter}>
                <span
                  className={styles.labelMonoTight}
                  style={{ color: "#0b1f4d" }}
                >
                  +91 671 231 4480
                </span>
                <Link href="/centers" className={styles.cardArrowLink}>
                  <span>View Center</span>
                  <span
                    className={`material-symbols-outlined ${styles.arrowIcon}`}
                    style={{ fontSize: 18 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </footer>
            </MotionReveal>

            <MotionReveal
              variant="up"
              delayMs={160}
              className={styles.centerSubCard}
            >
              <div className={styles.courseCardCopy}>
                <div className={styles.courseCardTopMeta}>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#964900" }}
                  >
                    Bhubaneswar
                  </span>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#056e00" }}
                  >
                    Enquiry Open
                  </span>
                </div>
                <h3 className={styles.headlineSm}>
                  KSDF Bhubaneswar Innovation Center
                </h3>
                <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                  2nd Floor, Janpath Tower, Saheed Nagar, Bhubaneswar, Odisha
                  751007
                </p>
                <p className={styles.bodySm} style={{ color: "#45464f" }}>
                  Full-Stack &amp; Analytics Lab · Embedded Systems Studio ·
                  Interview Suites
                </p>
              </div>
              <footer className={styles.centerSubFooter}>
                <span
                  className={styles.labelMonoTight}
                  style={{ color: "#0b1f4d" }}
                >
                  +91 674 254 9021
                </span>
                <Link href="/centers" className={styles.cardArrowLink}>
                  <span>View Center</span>
                  <span
                    className={`material-symbols-outlined ${styles.arrowIcon}`}
                    style={{ fontSize: 18 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </footer>
            </MotionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
