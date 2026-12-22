import { Suspense } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { COURSES, type CourseCategory } from "@/data/publicCatalog";
import styles from "./courses.module.css";

type PublicCourse = (typeof COURSES)[number];

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function getCourses(): Promise<PublicCourse[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/public/courses`, {
      cache: "no-store",
    });
    if (!res.ok) return COURSES;
    const data = (await res.json()) as {
      courses?: Array<{ id: string; slug: string; title: string }>;
    };
    if (!data.courses || data.courses.length === 0) return COURSES;
    return data.courses.map((c) => {
      const fallback = COURSES.find((fc) => fc.slug === c.slug);
      return (
        fallback ?? {
          slug: c.slug,
          title: c.title,
          category: "Digital",
          duration: "8 Weeks",
          mode: "In-person",
          level: "Beginner",
          summary: "Structured practical training program.",
          outcomes: [],
          syllabus: [],
          eligibility: "Open to all learners",
          certification: "KSDF Verified Certificate",
          image: "/images/courses/digital.jpg",
        }
      );
    });
  } catch {
    return COURSES;
  }
}

const CATEGORIES: Array<"All" | CourseCategory> = [
  "All",
  "Digital",
  "Electronics",
  "Business",
];

interface CoursesPageProps {
  searchParams: Promise<{ category?: string }>;
}

async function CoursesCatalog({ searchParams }: CoursesPageProps) {
  const params = await searchParams;
  const rawCategory = params.category ?? "All";
  const activeCategory: "All" | CourseCategory = CATEGORIES.includes(
    rawCategory as "All" | CourseCategory
  )
    ? (rawCategory as "All" | CourseCategory)
    : "All";

  const allCourses = await getCourses();
  const filteredCourses =
    activeCategory === "All"
      ? allCourses
      : allCourses.filter((course) => course.category === activeCategory);

  return (
    <div className={styles.container}>
      <div className={styles.filterBar}>
        <nav className={styles.filterLinks} aria-label="Course categories">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const href =
              category === "All"
                ? "/courses"
                : `/courses?category=${encodeURIComponent(category)}`;
            return (
              <Link
                key={category}
                href={href}
                className={`${styles.filterLink} ${
                  isActive ? styles.filterLinkActive : ""
                }`}
              >
                {category}
              </Link>
            );
          })}
        </nav>
        <p className={styles.resultCount}>
          Showing {filteredCourses.length}{" "}
          {filteredCourses.length === 1 ? "program" : "programs"}
        </p>
      </div>

      <div className={styles.grid}>
        {filteredCourses.map((course) => (
          <article key={course.slug} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.badge}>{course.category}</span>
              <h2 className={styles.cardTitle}>{course.title}</h2>
              <p className={styles.cardSummary}>{course.summary}</p>
            </div>

            <div>
              <div className={styles.metaRow}>
                <span className={styles.metaItem}>{course.duration}</span>
                <span>·</span>
                <span className={styles.metaItem}>{course.mode}</span>
                <span>·</span>
                <span>{course.level}</span>
              </div>
            </div>

            <Link
              href={`/courses/${course.slug}`}
              className={styles.cardLink}
            >
              View Syllabus &amp; Details →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function CoursesPage({ searchParams }: CoursesPageProps) {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.container}>
            <span className={styles.eyebrow}>KSDF Course Catalog</span>
            <h1 className={styles.title}>Practical, Job-Ready Skill Programs</h1>
            <p className={styles.subtitle}>
              Explore industry-aligned training across Digital, Electronics, and
              Business tracks. Every program includes hands-on lab practice and
              placement guidance.
            </p>
          </div>
        </section>

        <section className={styles.catalogSection}>
          <Suspense fallback={<div className={styles.container}>Loading courses...</div>}>
            <CoursesCatalog searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
      <Footer />
    </div>
  );
}
