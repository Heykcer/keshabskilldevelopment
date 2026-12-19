import styles from "./homepage.module.css";

const FAQS = [
  {
    q: "Who can apply for KSDF courses?",
    a: "Youth and adult learners looking for practical, job-ready skills. Specific prerequisites are listed on each course page.",
  },
  {
    q: "How do I join a batch?",
    a: "Submit an enquiry online or visit a nearby KSDF center. A counselor will confirm batch dates and seat availability.",
  },
  {
    q: "Are certificates verifiable?",
    a: "Yes. Every issued completion certificate includes a unique verification code and QR link that employers can check online.",
  },
  {
    q: "What are the class timings?",
    a: "Centers run morning and afternoon batches in-person, with hands-on lab sessions and tracked attendance.",
  },
];

export function FaqSection() {
  return (
    <section className={styles.sectionAlt}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Frequently asked questions.</h2>
            <p>Quick answers about admissions, batches, and certificates.</p>
          </div>
        </div>

        <div className={styles.faqGrid}>
          {FAQS.map((item) => (
            <article key={item.q} className={styles.card}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
