import styles from "./homepage.module.css";

const STORIES = [
  {
    name: "Ananya Das",
    role: "Spreadsheet Essentials · Jajpur",
    quote:
      "The hands-on spreadsheet exercises helped me clear my office assistant interview within two weeks of completing the batch.",
    avatar: "/images/story-1.jpg",
  },
  {
    name: "Rakesh Mohanty",
    role: "Basic Electrical & Wiring · Cuttack",
    quote:
      "Practicing on real wiring boards with safety checks gave me the confidence to take up independent maintenance work.",
    avatar: "/images/story-2.jpg",
  },
  {
    name: "Subhalaxmi Jena",
    role: "Retail & Customer Operations · Bhubaneswar",
    quote:
      "Learning POS billing and inventory tracking in a real mock counter made my transition to a retail store seamless.",
    avatar: "/images/story-3.jpg",
  },
];

export function StoriesSection() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Learner stories.</h2>
            <p>Real outcomes from trainees across our Odisha centers.</p>
          </div>
        </div>

        <div className={styles.grid3}>
          {STORIES.map((story) => (
            <article key={story.name} className={styles.card}>
              <div className={styles.storyHeader}>
                <img
                  src={story.avatar}
                  alt={story.name}
                  className={styles.storyAvatar}
                  width={48}
                  height={48}
                />
                <div>
                  <h3>{story.name}</h3>
                  <div className={styles.storyRole}>{story.role}</div>
                </div>
              </div>
              <p>&ldquo;{story.quote}&rdquo;</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
