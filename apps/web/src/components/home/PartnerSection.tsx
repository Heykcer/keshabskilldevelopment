import Link from "next/link";
import { MotionReveal } from "./MotionReveal";
import type { CmsPageContent } from "@/lib/cmsSchema";
import styles from "./homepage.module.css";

export function PartnerSection({ cms }: { cms?: CmsPageContent }) {
  const lead =
    cms?.bannerLead ||
    "Take the first step towards building your practical knowledge, confidence, and career with Keshab Skill Development Foundation.";
  return (
    <section className={styles.ctaSection}>
      <div className={styles.container}>
        <div className={styles.ctaGrid}>
          <MotionReveal variant="up" className={styles.ctaCopy}>
            <span className={styles.labelMono} style={{ color: "#f58220" }}>
              Admissions Open Across Odisha
            </span>
            <h2 className={styles.displayLg} style={{ color: "#ffffff" }}>
              Your Potential.
              <br />
              Your Journey.
              <br />
              <span style={{ color: "#f58220" }}>Your Future.</span>
            </h2>
            <p
              className={styles.bodyLg}
              style={{ color: "#dbe1ff", maxWidth: 576 }}
            >
              {lead}
            </p>
            <div className={styles.ctaActions}>
              <Link href="/inquire" className={styles.ctaBtnPrimary}>
                <span>Apply Now</span>
                <span
                  className={`material-symbols-outlined ${styles.arrowIcon}`}
                  style={{ fontSize: 18 }}
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
              <Link href="/inquire" className={styles.ctaBtnSecondary}>
                <span>Contact Us</span>
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal variant="scale" delayMs={100} className={styles.ctaMedia}>
            <div className={styles.ctaImgFrame}>
              <img
                src="/images/stitch/cta_future_students.jpg"
                alt="Confident Indian trainees walking together on campus"
                className={styles.ctaImg}
              />
            </div>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
