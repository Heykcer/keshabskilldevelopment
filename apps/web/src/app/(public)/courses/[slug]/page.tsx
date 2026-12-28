import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { COURSES } from "@/data/publicCatalog";
import styles from "./courseDetail.module.css";

type PublicCourse = (typeof COURSES)[number];

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function getCourseBySlug(slug: string): Promise<PublicCourse | undefined> {
  "use cache";
  const fallback = COURSES.find((item) => item.slug === slug);
  try {
    const res = await fetch(
      `${API_BASE}/api/v1/public/courses/${encodeURIComponent(slug)}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      course?: { id: string; slug: string; title: string };
    };
    if (!data.course) return fallback;
    return (
      fallback ?? {
        slug: data.course.slug,
        title: data.course.title,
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
  } catch {
    return fallback;
  }
}

interface CourseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return COURSES.map((course) => ({ slug: course.slug }));
}

export default async function CourseDetailPage({
  params,
}: CourseDetailPageProps) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.container}>
            <Link href="/courses" className={styles.backLink}>
              ← Back to Course Catalog
            </Link>
            <div>
              <span className={styles.badge}>{course.category}</span>
            </div>
            <h1 className={styles.title}>{course.title}</h1>
            <p className={styles.summary}>{course.summary}</p>

            <div className={styles.metaGrid}>
              <div className={styles.metaChip}>
                <span className={styles.metaLabel}>Duration</span>
                <span className={styles.metaValue}>{course.duration}</span>
              </div>
              <div className={styles.metaChip}>
                <span className={styles.metaLabel}>Training Mode</span>
                <span className={styles.metaValue}>{course.mode}</span>
              </div>
              <div className={styles.metaChip}>
                <span className={styles.metaLabel}>Level</span>
                <span className={styles.metaValue}>{course.level}</span>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.contentSection}>
          <div className={`${styles.container} ${styles.layoutGrid}`}>
            <div>
              <div className={styles.card}>
                <h2 className={styles.sectionHeading}>What You Will Learn</h2>
                <ul className={styles.outcomesList}>
                  {course.outcomes.map((outcome) => (
                    <li key={outcome}>{outcome}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.card}>
                <h2 className={styles.sectionHeading}>Syllabus Overview</h2>
                <div className={styles.syllabusList}>
                  {course.syllabus.map((mod) => (
                    <div key={mod.module} className={styles.moduleBox}>
                      <h3 className={styles.moduleTitle}>{mod.module}</h3>
                      <ul className={styles.topicList}>
                        {mod.topics.map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className={styles.sidebarCard}>
              <h2 className={styles.sidebarTitle}>Program Details</h2>
              <div className={styles.factList}>
                <div>
                  <span className={styles.factLabel}>Eligibility</span>
                  <span className={styles.factValue}>{course.eligibility}</span>
                </div>
                <div>
                  <span className={styles.factLabel}>Certification</span>
                  <span className={styles.factValue}>
                    {course.certification}
                  </span>
                </div>
                <div>
                  <span className={styles.factLabel}>Training Mode</span>
                  <span className={styles.factValue}>{course.mode}</span>
                </div>
              </div>

              <Link href="/inquire" className={styles.ctaBtn}>
                Apply / Inquire
              </Link>
              <p className={styles.ctaNote}>
                Speak with a KSDF counselor about upcoming batch dates and
                center availability.
              </p>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
