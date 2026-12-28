"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import type { CourseCategory, CourseItem } from "@/data/publicCatalog";
import styles from "./innerPages.module.css";

interface CoursesCatalogClientProps {
  courses: CourseItem[];
  initialCategory?: "All" | CourseCategory;
}

const IMAGE_BY_SLUG: Record<string, string> = {
  "web-application-development": "/images/stitch/course_digital_web.jpg",
  "industrial-iot-embedded-systems": "/images/stitch/course_electronics_iot.jpg",
  "solar-pv-installation-maintenance": "/images/stitch/course_solar_pv.jpg",
  "accounting-gst-tally-operations": "/images/stitch/course_business_retail.jpg",
};

const CENTERS_BY_SLUG: Record<string, string> = {
  "web-application-development": "Jajpur · Bhubaneswar",
  "industrial-iot-embedded-systems": "Jajpur · Bhubaneswar",
  "solar-pv-installation-maintenance": "Jajpur · Cuttack",
  "accounting-gst-tally-operations": "All Centers",
  "data-analytics-office-automation": "All Centers",
  "retail-customer-operations": "Jajpur · Cuttack",
};

export function CoursesCatalogClient({
  courses,
  initialCategory = "All",
}: CoursesCatalogClientProps) {
  const searchInputId = useId();
  const [activeCategory, setActiveCategory] = useState<"All" | CourseCategory>(
    initialCategory
  );
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    return {
      All: courses.length,
      Digital: courses.filter((c) => c.category === "Digital").length,
      Electronics: courses.filter((c) => c.category === "Electronics").length,
      Business: courses.filter((c) => c.category === "Business").length,
    };
  }, [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      const catMatch =
        activeCategory === "All" || course.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack =
        `${course.title} ${course.category} ${course.summary} ${course.mode} ${course.level}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [courses, activeCategory, query]);

  const featured =
    filtered.find((c) => c.slug === "web-application-development") ??
    (activeCategory === "All" && !query ? filtered[0] : undefined);
  const rest = useMemo(() => {
    const remaining = featured
      ? filtered.filter((c) => c.slug !== featured.slug)
      : filtered;
    const rank = (c: CourseItem) => {
      if (c.category === "Electronics") return 0;
      if (IMAGE_BY_SLUG[c.slug]) return 1;
      return 2;
    };
    return [...remaining].sort((a, b) => rank(a) - rank(b));
  }, [featured, filtered]);

  return (
    <>
      {/* FILTER & SEARCH TOOLBAR */}
      <section className={styles.toolbarSection}>
        <div className={`${styles.container} ${styles.toolbarInner}`}>
          <div
            role="tablist"
            aria-label="Course Categories"
            className={styles.filterRow}
          >
            {(["All", "Digital", "Electronics", "Business"] as const).map(
              (cat) => {
                const label =
                  cat === "All"
                    ? `All Tracks (${counts.All})`
                    : `${cat} (${counts[cat]})`;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`${styles.filterPill} ${
                      activeCategory === cat ? styles.filterPillActive : ""
                    }`}
                  >
                    {label}
                  </button>
                );
              }
            )}
          </div>

          <div className={styles.searchWrap}>
            <label htmlFor={searchInputId} className={styles.srOnly}>
              Search courses
            </label>
            <span
              className={`material-symbols-outlined ${styles.searchIcon}`}
              aria-hidden="true"
            >
              search
            </span>
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by skill, tool, or track..."
              className={styles.searchInput}
            />
          </div>
        </div>
      </section>

      {/* COURSE CATALOG GRID */}
      <section className={styles.sectionSurface}>
        <div className={styles.container}>
          {filtered.length === 0 ? (
            <p className={styles.emptyState}>
              No courses matched your search. Clear the search box or switch
              back to All Tracks.
            </p>
          ) : (
            <div key={`${activeCategory}-${query}`} className={styles.grid12}>
              {featured ? (
                <article className={styles.featuredRowCard}>
                  <div className={styles.featuredImgWrap}>
                    <img
                      src={
                        IMAGE_BY_SLUG[featured.slug] ??
                        "/images/stitch/course_digital_web.jpg"
                      }
                      alt={featured.title}
                      className={styles.featuredImg}
                    />
                    <span className={styles.pillOverlay}>
                      Featured · {featured.duration}
                    </span>
                  </div>
                  <div className={styles.featuredBody}>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 16,
                      }}
                    >
                      <div className={styles.metaSplit}>
                        <span
                          className={styles.labelMonoTight}
                          style={{ color: "#964900" }}
                        >
                          {featured.category} Track · {featured.mode}
                        </span>
                        <span
                          className={styles.labelMonoTight}
                          style={{ color: "#056e00" }}
                        >
                          Admissions Open
                        </span>
                      </div>
                      <h2 className={styles.headlineLg}>{featured.title}</h2>
                      <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                        {featured.summary}
                      </p>
                      <div className={styles.miniInfoGrid}>
                        <div className={styles.miniInfoBox}>
                          <span
                            className={styles.labelMonoTight}
                            style={{ color: "#45464f" }}
                          >
                            Schedule
                          </span>
                          <p
                            style={{
                              fontWeight: 600,
                              fontSize: 14,
                              color: "#0b1f4d",
                              margin: "2px 0 0",
                            }}
                          >
                            Mon–Fri · 2 Hrs/Day
                          </p>
                        </div>
                        <div className={styles.miniInfoBox}>
                          <span
                            className={styles.labelMonoTight}
                            style={{ color: "#45464f" }}
                          >
                            Centers
                          </span>
                          <p
                            style={{
                              fontWeight: 600,
                              fontSize: 14,
                              color: "#0b1f4d",
                              margin: "2px 0 0",
                            }}
                          >
                            {CENTERS_BY_SLUG[featured.slug] ?? "All Centers"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={styles.bodySm} style={{ color: "#45464f" }}>
                        Includes Capstone &amp; QR-Verified Certificate
                      </span>
                      <Link
                        href={`/courses/${featured.slug}`}
                        className={styles.btnNavy}
                      >
                        <span>View &amp; Apply</span>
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
              ) : null}

              {rest.map((course) => {
                const imgSrc = IMAGE_BY_SLUG[course.slug];
                const isElectronics = course.category === "Electronics";
                const cardClass = isElectronics
                  ? styles.halfCard
                  : styles.thirdCard;
                const imgWrapClass = isElectronics
                  ? styles.halfImgWrap
                  : styles.thirdImgWrap;
                const imgClass = isElectronics
                  ? styles.halfImg
                  : styles.thirdImg;
                const bodyClass = isElectronics
                  ? styles.halfBody
                  : styles.thirdBody;

                return (
                  <article key={course.slug} className={cardClass}>
                    {imgSrc ? (
                      <div className={imgWrapClass}>
                        <img
                          src={imgSrc}
                          alt={course.title}
                          className={imgClass}
                        />
                        {isElectronics ? (
                          <span className={styles.pillOverlay}>
                            {course.duration}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    <div className={bodyClass}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        <div className={styles.metaSplit}>
                          <span
                            className={styles.labelMonoTight}
                            style={{ color: "#964900" }}
                          >
                            {course.category}
                            {isElectronics ? " Track" : ""}
                          </span>
                          <span
                            className={styles.labelMonoTight}
                            style={{ color: "#056e00" }}
                          >
                            {isElectronics
                              ? course.mode
                              : `${course.duration}${
                                  !imgSrc ? ` · ${course.level}` : ""
                                }`}
                          </span>
                        </div>
                        <h2
                          className={
                            isElectronics ? styles.headlineMd : styles.headlineSm
                          }
                        >
                          {course.title}
                        </h2>
                        <p
                          className={imgSrc && !isElectronics ? styles.bodySm : styles.bodyMd}
                          style={{ color: "#45464f" }}
                        >
                          {course.summary}
                        </p>
                      </div>

                      <div className={styles.cardFooter}>
                        <span
                          className={styles.bodySm}
                          style={{ color: "#45464f" }}
                        >
                          {CENTERS_BY_SLUG[course.slug] ?? "All Centers"}
                        </span>
                        <Link
                          href={`/courses/${course.slug}`}
                          className={styles.cardArrowLink}
                        >
                          <span>Apply Now</span>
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
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
