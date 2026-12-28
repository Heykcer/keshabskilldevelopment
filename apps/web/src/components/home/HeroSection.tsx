import Link from "next/link";
import styles from "./homepage.module.css";

export function HeroSection() {
  return (
    <section className={styles.hero}>
      {/* Layer 1: Uploaded Hero Banner Artwork (Desktop + Mobile art direction) */}
      <div className={styles.heroBg} aria-hidden="true">
        <picture style={{ width: "100%", height: "100%", display: "contents" }}>
          <source
            media="(max-width: 767px)"
            srcSet="/images/stitch/hero-banner-mobile-365627.jpg"
          />
          <img
            src="/images/stitch/hero-banner-a318a5.jpg"
            alt="Smiling Indian female student holding books with backpack against deep navy, golden sun, and emerald green geometric arcs"
            className={`${styles.heroBgDesktop} ${styles.heroBackdropAnim}`}
          />
        </picture>
        <div className={styles.heroTopScrim} />
      </div>

      {/* Layer 5: Editorial Typography & Primary Actions (Seated in Built-In Blank Space) */}
      <div className={styles.heroTypography}>
        <div className={styles.heroStack}>
          <p className={`${styles.heroKicker} ${styles.heroKickerAnim}`}>
            Where Potential Becomes Possibility
          </p>

          <h1 className={`${styles.heroTitle} ${styles.heroTitleAnim}`}>
            Your Skills.
            <br />
            <span className={styles.heroTitleSaffron}>Your Future.</span>
            <br />
            Your Possibilities.
          </h1>

          <p className={`${styles.heroLead} ${styles.heroLeadAnim}`}>
            Build practical expertise, discover new opportunities and take your
            first step towards a meaningful career.
          </p>

          <div className={`${styles.heroActions} ${styles.heroActionsAnim}`}>
            <Link href="/courses" className={styles.heroBtnPrimary}>
              <span>Explore Courses</span>
              <span
                className={`material-symbols-outlined ${styles.arrowIcon}`}
                style={{ fontSize: 20 }}
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>

            <Link href="/inquire" className={styles.heroBtnSecondary}>
              <span className={styles.heroBtnTextDesktop}>Apply for Admission</span>
              <span className={styles.heroBtnTextMobile}>Apply Now</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Distinctive Logo-Geometry Chevron-Prism Transition (Desktop) */}
      <div className={styles.heroChevronDesktop} aria-hidden="true">
        <svg
          className={styles.heroChevronDesktopSvg}
          viewBox="0 0 1440 80"
          fill="none"
          preserveAspectRatio="none"
        >
          <path d="M0 80 L0 56 L520 56 L610 12 L1440 12 L1440 80 Z" fill="#FFFFFF" />
          <path
            d="M0 56 L520 56 L610 12 L1440 12"
            stroke="#F58220"
            strokeWidth="3"
            className={styles.heroStrokeSaffron}
          />
          <path
            d="M512 64 L604 20 L860 20"
            stroke="#138808"
            strokeWidth="2"
            strokeOpacity="0.8"
            className={styles.heroStrokeEmerald}
          />
        </svg>
      </div>

      {/* Distinctive Logo-Geometry Chevron-Prism Transition (Mobile) */}
      <div className={styles.heroChevronMobile} aria-hidden="true">
        <svg
          className={styles.heroChevronMobileSvg}
          viewBox="0 0 390 40"
          fill="none"
          preserveAspectRatio="none"
        >
          <path d="M0 40 L0 28 L150 28 L190 8 L390 8 L390 40 Z" fill="#FFFFFF" />
          <path
            d="M0 28 L150 28 L190 8 L390 8"
            stroke="#F58220"
            strokeWidth="2.5"
            className={styles.heroStrokeSaffron}
          />
          <path
            d="M144 33 L186 13 L280 13"
            stroke="#138808"
            strokeWidth="1.5"
            strokeOpacity="0.8"
            className={styles.heroStrokeEmerald}
          />
        </svg>
      </div>
    </section>
  );
}
