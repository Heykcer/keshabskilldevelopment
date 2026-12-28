"use client";

import { useEffect, useRef, useState } from "react";
import { MotionReveal } from "./MotionReveal";
import styles from "./homepage.module.css";

const STEPS = [
  {
    num: "01",
    title: "Discover",
    desc: "Compare Digital, Electronics, and Business tracks by duration and mode.",
    tone: "navy" as const,
    dotDelay: 0,
  },
  {
    num: "02",
    title: "Apply",
    desc: "Submit your enquiry online or visit a nearby center for counseling.",
    tone: "navy" as const,
    dotDelay: 160,
  },
  {
    num: "03",
    title: "Learn",
    desc: "Confirm your batch timing and build foundations with experienced trainers.",
    tone: "secondary" as const,
    dotDelay: 320,
  },
  {
    num: "04",
    title: "Practice",
    desc: "Master real tools in dedicated computer, IoT, solar, and retail labs.",
    tone: "secondary" as const,
    dotDelay: 480,
  },
  {
    num: "05",
    title: "Progress",
    desc: "Pass your assessment to earn a QR-verified certificate and step into work.",
    tone: "tertiary" as const,
    dotDelay: 640,
  },
];

export function AdmissionsStepsSection() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    setHidden(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHidden(false);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -30px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.journeySection}>
      <div className={`${styles.container} ${styles.journeyInner}`}>
        <MotionReveal variant="up">
          <div className={styles.journeyHeader}>
            <div className={styles.journeyHeadingCol}>
              <span className={styles.labelMono} style={{ color: "#964900" }}>
                Student Journey Roadmap
              </span>
              <h2 className={styles.displayMd}>Your Journey Starts Here</h2>
            </div>
            <p className={`${styles.bodyMd} ${styles.journeySub}`}>
              A clear, approachable pathway from discovering your track to earning a
              QR-verified KSDF certificate.
            </p>
          </div>
        </MotionReveal>

        <div
          ref={wrapRef}
          className={`${styles.journeyWrap} ${
            hidden ? styles.journeyWrapHidden : ""
          }`}
        >
          {/* Mobile/tablet vertical gradient rail (<1024px) */}
          <div className={styles.journeyMobileRail} aria-hidden="true" />

          {/* Signature Curved Gradient SVG Connector Line — knots aligned with 01–05 */}
          <svg
            className={styles.journeyCurveSvg}
            viewBox="0 0 1296 56"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M24 36 C 110 20, 200 22, 290 26 C 380 30, 465 34, 555 28 C 645 22, 730 20, 821 26 C 910 32, 995 20, 1086 16"
              stroke="url(#journey-grad-1)"
              strokeWidth="3"
              strokeLinecap="round"
              className={styles.journeyPath}
            />
            <defs>
              <linearGradient
                id="journey-grad-1"
                x1="24"
                y1="36"
                x2="1086"
                y2="16"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#0B1F4D" />
                <stop offset="0.5" stopColor="#F58220" />
                <stop offset="1" stopColor="#138808" />
              </linearGradient>
            </defs>
            <circle
              cx="24"
              cy="36"
              r="7"
              fill="#0B1F4D"
              className={styles.journeyDot}
              style={{ transitionDelay: "0ms" }}
            />
            <circle
              cx="290"
              cy="26"
              r="7"
              fill="#0B1F4D"
              className={styles.journeyDot}
              style={{ transitionDelay: "160ms" }}
            />
            <circle
              cx="555"
              cy="28"
              r="7"
              fill="#F58220"
              className={styles.journeyDot}
              style={{ transitionDelay: "320ms" }}
            />
            <circle
              cx="821"
              cy="26"
              r="7"
              fill="#F58220"
              className={styles.journeyDot}
              style={{ transitionDelay: "480ms" }}
            />
            <circle
              cx="1086"
              cy="16"
              r="8"
              fill="#138808"
              className={styles.journeyDot}
              style={{ transitionDelay: "640ms" }}
            />
          </svg>

          <div className={styles.journeyGrid}>
            {STEPS.map((step, idx) => {
              const numClass =
                step.tone === "navy"
                  ? styles.journeyNumNavy
                  : step.tone === "secondary"
                  ? styles.journeyNumSecondary
                  : styles.journeyNumTertiary;
              return (
                <MotionReveal
                  key={step.num}
                  variant="up"
                  delayMs={idx * 70}
                  className={styles.journeyStep}
                >
                  <span className={`${styles.journeyNum} ${numClass}`}>
                    {step.num}
                  </span>
                  <h3
                    className={styles.headlineSm}
                    style={
                      step.tone === "tertiary" ? { color: "#056e00" } : undefined
                    }
                  >
                    {step.title}
                  </h3>
                  <p className={styles.bodySm} style={{ color: "#45464f" }}>
                    {step.desc}
                  </p>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
