import styles from "./homepage.module.css";

const STEPS = [
  {
    step: "01",
    title: "Enquire & Counsel",
    description:
      "Submit an enquiry online or visit your nearest KSDF center to pick the right skill track.",
  },
  {
    step: "02",
    title: "Join a Practical Batch",
    description:
      "Attend hands-on classroom and lab sessions with attendance and progress tracked.",
  },
  {
    step: "03",
    title: "Get QR-Verified Certified",
    description:
      "Pass your assessment to earn a completion certificate verifiable online via QR code.",
  },
];

export function AdmissionsStepsSection() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>How admissions work.</h2>
            <p>Three simple steps from enquiry to a verified certificate.</p>
          </div>
        </div>

        <div className={styles.grid3}>
          {STEPS.map((item) => (
            <article key={item.step} className={styles.card}>
              <span className={styles.stepBadge}>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
