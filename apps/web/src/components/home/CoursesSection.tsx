"use client";

import { useState } from "react";
import Link from "next/link";
import { MotionReveal } from "./MotionReveal";
import styles from "./homepage.module.css";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "digital", label: "Digital" },
  { key: "electronics", label: "Electronics" },
  { key: "business", label: "Business" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export function CoursesSection() {
  const [filter, setFilter] = useState<FilterKey>("all");

  const show = (cat: Exclude<FilterKey, "all">) =>
    filter === "all" || filter === cat;

  return (
    <section id="courses" className={styles.coursesSection}>
      <div className={`${styles.container} ${styles.coursesInner}`}>
        <MotionReveal>
          <div className={styles.coursesHeader}>
          <div className={styles.coursesHeadingCol}>
            <span className={styles.labelMono} style={{ color: "#964900" }}>
              KSDF Course Catalog · 3+ Skill Tracks
            </span>
            <h2 className={styles.displayMd}>
              Find the Right Skills for Your Ambition
            </h2>
            <p className={styles.bodyMd} style={{ color: "#45464f" }}>
              Structured classroom and lab programs aligned with employability and
              local industry across Digital, Electronics, and Business tracks.
            </p>
          </div>

          <div role="tablist" aria-label="Course Categories" className={styles.filterRow}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`${styles.filterBtn} ${
                  filter === f.key ? styles.filterBtnActive : ""
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        </MotionReveal>

        <div
          key={filter}
          id="courses-grid"
          className={`${styles.coursesGrid} ${styles.coursesGridAnim}`}
        >
          {/* Featured Track: Digital */}
          {show("digital") && (
            <article className={styles.courseFeatured}>
              <div className={styles.courseFeaturedImgWrap}>
                <img
                  src="/images/stitch/course_digital_web.jpg"
                  alt="Students building web applications in a computer lab"
                  className={styles.courseFeaturedImg}
                />
                <span className={styles.courseFeaturedBadge}>
                  Featured Track · 16 Weeks
                </span>
              </div>
              <div className={styles.courseFeaturedBody}>
                <div className={styles.courseFeaturedCopy}>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#964900" }}
                  >
                    Digital Track · Hybrid (Lab + Online)
                  </span>
                  <h3 className={styles.headlineLg}>
                    Web Application Development
                  </h3>
                  <p className={styles.bodyLg} style={{ color: "#45464f" }}>
                    Build full-stack web applications with TypeScript, React,
                    Next.js, and PostgreSQL through guided lab projects.
                  </p>
                  <p className={styles.bodySm} style={{ color: "#45464f" }}>
                    Level: Intermediate · Includes Capstone &amp; QR-Verified
                    Assessment
                  </p>
                </div>
                <div className={styles.courseFeaturedFooter}>
                  <Link
                    href="/courses/web-application-development"
                    className={styles.cardArrowLink}
                  >
                    <span>View Course</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Half-width: Electronics 1 */}
          {show("electronics") && (
            <article className={styles.courseHalf}>
              <div className={styles.courseHalfImgWrap}>
                <img
                  src="/images/stitch/course_electronics_iot.jpg"
                  alt="Vocational student testing an electronics circuit board"
                  className={styles.courseHalfImg}
                />
              </div>
              <div className={styles.courseHalfBody}>
                <div className={styles.courseCardCopy}>
                  <div className={styles.courseCardTopMeta}>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#964900" }}
                    >
                      Electronics Track
                    </span>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#056e00" }}
                    >
                      14 Weeks
                    </span>
                  </div>
                  <h3 className={styles.headlineMd}>
                    Industrial IoT &amp; Embedded Systems
                  </h3>
                  <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                    Hands-on microcontroller programming, sensor interfacing, PCB
                    basics, and industrial telemetry diagnostics.
                  </p>
                </div>
                <div className={styles.courseCardFooter}>
                  <span className={styles.bodySm} style={{ color: "#45464f" }}>
                    In-Person Lab · Intermediate
                  </span>
                  <Link href="/courses" className={styles.cardArrowLink}>
                    <span>View Course</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Half-width: Electronics 2 */}
          {show("electronics") && (
            <article className={styles.courseHalf}>
              <div className={styles.courseHalfImgWrap}>
                <img
                  src="/images/stitch/course_solar_pv.jpg"
                  alt="Trainees inspecting rooftop solar PV installation"
                  className={styles.courseHalfImg}
                />
              </div>
              <div className={styles.courseHalfBody}>
                <div className={styles.courseCardCopy}>
                  <div className={styles.courseCardTopMeta}>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#964900" }}
                    >
                      Electronics Track
                    </span>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#056e00" }}
                    >
                      10 Weeks
                    </span>
                  </div>
                  <h3 className={styles.headlineMd}>
                    Solar PV Installation &amp; Maintenance
                  </h3>
                  <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                    Practical training in rooftop solar sizing, inverter wiring,
                    earthing, and safety compliance.
                  </p>
                </div>
                <div className={styles.courseCardFooter}>
                  <span className={styles.bodySm} style={{ color: "#45464f" }}>
                    Field + Lab · Beginner
                  </span>
                  <Link href="/courses" className={styles.cardArrowLink}>
                    <span>View Course</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Third-width: Business 1 (with image) */}
          {show("business") && (
            <article className={styles.courseThird}>
              <div className={styles.courseThirdImgWrap}>
                <img
                  src="/images/stitch/course_business_retail.jpg"
                  alt="Students practicing POS billing and Tally accounting"
                  className={styles.courseThirdImg}
                />
              </div>
              <div className={styles.courseThirdBody}>
                <div className={styles.courseCardCopy}>
                  <div className={styles.courseCardTopMeta}>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#964900" }}
                    >
                      Business
                    </span>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#056e00" }}
                    >
                      12 Weeks
                    </span>
                  </div>
                  <h3 className={styles.headlineSm}>
                    Accounting, GST &amp; Tally Operations
                  </h3>
                  <p className={styles.bodySm} style={{ color: "#45464f" }}>
                    Job-ready bookkeeping, GST return preparation, payroll basics,
                    and TallyPrime workflows.
                  </p>
                </div>
                <div className={styles.courseCardFooter}>
                  <span className={styles.bodySm} style={{ color: "#45464f" }}>
                    In-Person Lab · Beginner
                  </span>
                  <Link href="/courses" className={styles.cardArrowLink}>
                    <span>View Course</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Third-width: Digital 2 (text card) */}
          {show("digital") && (
            <article className={`${styles.courseThird} ${styles.courseTextOnly}`}>
              <div>
                <div
                  className={styles.courseCardTopMeta}
                  style={{ marginBottom: 8 }}
                >
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#964900" }}
                  >
                    Digital
                  </span>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#056e00" }}
                  >
                    12 Weeks · Beginner
                  </span>
                </div>
                <h3 className={styles.headlineSm}>
                  Data Analytics &amp; Office Automation
                </h3>
                <p
                  className={styles.bodyMd}
                  style={{ color: "#45464f", marginTop: 8 }}
                >
                  Spreadsheets, SQL reporting, and workplace productivity tools
                  for office roles.
                </p>
              </div>
              <div className={styles.courseCardFooter}>
                <span className={styles.bodySm} style={{ color: "#45464f" }}>
                  Lab + Assessment
                </span>
                <Link
                  href="/courses/data-analytics-office-automation"
                  className={styles.cardArrowLink}
                >
                  <span>View Course</span>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 18 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </div>
            </article>
          )}

          {/* Third-width: Business 2 (text card) */}
          {show("business") && (
            <article className={`${styles.courseThird} ${styles.courseTextOnly}`}>
              <div>
                <div
                  className={styles.courseCardTopMeta}
                  style={{ marginBottom: 8 }}
                >
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#964900" }}
                  >
                    Business
                  </span>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#056e00" }}
                  >
                    6–8 Weeks · Beginner
                  </span>
                </div>
                <h3 className={styles.headlineSm}>
                  Retail &amp; Customer Operations
                </h3>
                <p
                  className={styles.bodyMd}
                  style={{ color: "#45464f", marginTop: 8 }}
                >
                  Point-of-sale billing, inventory tracking, and micro-enterprise
                  management.
                </p>
              </div>
              <div className={styles.courseCardFooter}>
                <span className={styles.bodySm} style={{ color: "#45464f" }}>
                  Mock Retail Lab
                </span>
                <Link href="/courses" className={styles.cardArrowLink}>
                  <span>View Course</span>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 18 }}
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </div>
            </article>
          )}
        </div>

        <div className={styles.exploreAllWrap}>
          <Link href="/courses" className={styles.exploreAllBtn}>
            <span>Explore All Courses</span>
              <span
                className={`material-symbols-outlined ${styles.arrowIcon}`}
                style={{ fontSize: 18 }}
                aria-hidden="true"
              >
                arrow_forward
              </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
