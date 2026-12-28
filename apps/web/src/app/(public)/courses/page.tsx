import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoldenHeroBand } from "@/components/public/GoldenHeroBand";
import { CoursesCatalogClient } from "@/components/public/CoursesCatalogClient";
import { buildCmsMetadata, getPublishedCmsPage } from "@/server/cms/queries";
import { COURSES, type CourseCategory, type CourseItem } from "@/data/publicCatalog";
import homeStyles from "@/components/home/homepage.module.css";
import styles from "@/components/public/innerPages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCmsPage("courses");
  return buildCmsMetadata(cms);
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function getCourses(): Promise<CourseItem[]> {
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
        }
      );
    });
  } catch {
    return COURSES;
  }
}

const VALID_CATEGORIES: Array<"All" | CourseCategory> = [
  "All",
  "Digital",
  "Electronics",
  "Business",
];

interface CoursesPageProps {
  searchParams: Promise<{ category?: string }>;
}

async function CoursesCatalogLoader({ searchParams }: CoursesPageProps) {
  const params = await searchParams;
  const rawCategory = params.category ?? "All";
  const initialCategory: "All" | CourseCategory = VALID_CATEGORIES.includes(
    rawCategory as "All" | CourseCategory
  )
    ? (rawCategory as "All" | CourseCategory)
    : "All";

  const courses = await getCourses();
  return (
    <CoursesCatalogClient
      courses={courses}
      initialCategory={initialCategory}
    />
  );
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const cms = await getPublishedCmsPage("courses");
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
            <div className={styles.heroStatGrid2}>
              <div className={styles.heroStatCardSm}>
                <span className={styles.heroStatNum} style={{ color: "#f58220" }}>
                  6
                </span>
                <p
                  className={styles.bodySm}
                  style={{ color: "#dbe1ff", marginTop: 2 }}
                >
                  Active Skill Programs
                </p>
              </div>
              <div className={styles.heroStatCardSm}>
                <span className={styles.heroStatNum} style={{ color: "#cbffb8" }}>
                  6–16 Wks
                </span>
                <p
                  className={styles.bodySm}
                  style={{ color: "#dbe1ff", marginTop: 2 }}
                >
                  Flexible Batch Durations
                </p>
              </div>
            </div>
          }
        />

        <Suspense
          fallback={<CoursesCatalogClient courses={COURSES} initialCategory="All" />}
        >
          <CoursesCatalogLoader searchParams={searchParams} />
        </Suspense>

        {/* COUNSELING CTA BAND */}
        <section className={styles.sectionNavy}>
          <div className={`${styles.container} ${styles.counselingBanner}`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 672 }}>
              <span className={styles.labelMono} style={{ color: "#f58220" }}>
                Not Sure Which Track Fits?
              </span>
              <h2 className={styles.headlineLg} style={{ color: "#ffffff" }}>
                Speak With a KSDF Academic Counselor
              </h2>
              <p className={styles.bodyMd} style={{ color: "#dbe1ff" }}>
                Visit our Bidapada, Cuttack, or Bhubaneswar centers or submit an
                admission enquiry for free guidance on batch timings and
                prerequisites.
              </p>
            </div>
            <Link href="/inquire" className={styles.btnSaffron}>
              <span>Request Counseling</span>
              <span
                className={`material-symbols-outlined ${styles.arrowIcon}`}
                style={{ fontSize: 18 }}
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
