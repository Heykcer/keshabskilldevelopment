import Link from "next/link";
import styles from "./homepage.module.css";

const FEATURED_COURSES = [
  {
    slug: "spreadsheet-essentials",
    category: "Digital",
    title: "Spreadsheet Essentials",
    summary: "Practical data entry, formulas, and reporting for office roles.",
    duration: "6 Weeks",
    mode: "In-person",
    image: "/images/course-digital.jpg",
  },
  {
    slug: "basic-electrical-wiring",
    category: "Electronics",
    title: "Basic Electrical & Wiring",
    summary: "Safe residential wiring, testing, and maintenance fundamentals.",
    duration: "8 Weeks",
    mode: "Lab + Theory",
    image: "/images/course-electronics.jpg",
  },
  {
    slug: "retail-customer-operations",
    category: "Business",
    title: "Retail & Customer Operations",
    summary: "Point-of-sale billing, inventory tracking, and customer service.",
    duration: "6 Weeks",
    mode: "In-person",
    image: "/images/course-business.jpg",
  },
];

export function CoursesSection() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Featured Courses</h2>
            <p>Structured programs designed for employability and local industry needs.</p>
          </div>
          <Link href="/courses" className={styles.btnSecondary}>View all courses</Link>
        </div>

        <div className={styles.grid3}>
          {FEATURED_COURSES.map((course) => (
            <article key={course.slug} className={styles.card}>
              <img
                src={course.image}
                alt={course.title}
                className={styles.cardMedia}
                width={400}
                height={225}
              />
              <span className={styles.tag}>{course.category}</span>
              <h3>{course.title}</h3>
              <p>{course.summary}</p>
              <div className={styles.cardMeta}>
                <span>{course.duration}</span>
                <span>{course.mode}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
