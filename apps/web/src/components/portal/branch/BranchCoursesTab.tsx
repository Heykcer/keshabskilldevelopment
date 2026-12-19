import styles from "../portal.module.css";

const CURRICULUM_DATA = [
  {
    slug: "spreadsheet-essentials",
    title: "Spreadsheet Essentials",
    modules: ["Data Entry & Formatting", "Formulas & Lookups", "Charts & Reporting"],
    enrolledCount: 18,
    students: ["Ananya Das", "Suresh Patel", "Priya Nair"],
  },
  {
    slug: "basic-electrical-wiring",
    title: "Basic Electrical & Wiring",
    modules: ["Safety & Tools", "Residential Circuits", "Testing & Fault Finding"],
    enrolledCount: 14,
    students: ["Rakesh Mohanty", "Bikash Sahoo"],
  },
  {
    slug: "retail-customer-operations",
    title: "Retail & Customer Operations",
    modules: ["POS Billing", "Inventory Tracking", "Customer Service"],
    enrolledCount: 12,
    students: ["Subhalaxmi Jena", "Kiran Rout"],
  },
];

export function BranchCoursesTab() {
  return (
    <section className={styles.card}>
      <h3>Courses, Curriculum &amp; Enrolled Students</h3>
      <p className={styles.muted}>
        View published courses, their curriculum modules, and students currently enrolled.
      </p>
      <div className={styles.stack} style={{ marginTop: "1rem" }}>
        {CURRICULUM_DATA.map((course) => (
          <article key={course.slug} className={styles.kpiCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <strong>{course.title}</strong>
              <span className={styles.badge}>{course.enrolledCount} Enrolled</span>
            </div>
            <p className={styles.muted} style={{ margin: "0.5rem 0" }}>
              <strong>Curriculum:</strong> {course.modules.join(" → ")}
            </p>
            <p className={styles.muted} style={{ margin: 0 }}>
              <strong>Students:</strong> {course.students.join(", ")}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
