import styles from "./homepage.module.css";

export function PracticeSection() {
  return (
    <section className={styles.practiceSection}>
      <div className={`${styles.container} ${styles.practiceGrid}`}>
        <div className={styles.practiceMedia}>
          <img
            src="/images/practice-classroom.jpg"
            alt="Instructor guiding learners in a KSDF classroom"
            width={560}
            height={340}
          />
        </div>
        <div className={styles.practiceCopy}>
          <h2>
            Practice makes
            <br />
            <span className={styles.practiceAccent}>progress.</span>
          </h2>
          <p>
            Learn from expert instructors, work on real tasks, and build
            job-ready skills through structured classroom labs.
          </p>
        </div>
      </div>
    </section>
  );
}
