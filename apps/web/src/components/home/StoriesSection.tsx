import Link from "next/link";
import { MotionReveal } from "./MotionReveal";
import styles from "./homepage.module.css";

const STORIES = [
  {
    quote:
      "The hands-on spreadsheet exercises helped me clear my office assistant interview within two weeks of completing the batch.",
    name: "Ananya Das",
    meta: "Spreadsheet Essentials · Jajpur",
    delay: 0,
  },
  {
    quote:
      "Practicing on real wiring boards with safety checks gave me the confidence to take up independent maintenance work.",
    name: "Rakesh Mohanty",
    meta: "Basic Electrical & Wiring · Cuttack",
    delay: 80,
  },
  {
    quote:
      "Learning POS billing and inventory tracking in a real mock counter made my transition to a retail store seamless.",
    name: "Subhalaxmi Jena",
    meta: "Retail & Customer Operations · Bhubaneswar",
    delay: 140,
  },
];

const QUICK_SERVICES = [
  { href: "/login", label: "Student Portal", icon: "login", color: "#0b1f4d" },
  { href: "/login", label: "Staff Portal", icon: "badge", color: "#0b1f4d" },
  {
    href: "/verify",
    label: "Certificate Verification",
    icon: "qr_code_scanner",
    color: "#056e00",
  },
  {
    href: "/inquire",
    label: "Admission Enquiry",
    icon: "assignment",
    color: "#964900",
  },
  {
    href: "/partnerships",
    label: "Partnership Enquiry",
    icon: "handshake",
    color: "#0b1f4d",
    wideOnMobile: true,
  },
];

export function StoriesSection() {
  return (
    <section className={styles.storiesSection}>
      <div className={`${styles.container} ${styles.storiesInner}`}>
        <MotionReveal variant="up">
          <div className={styles.storiesHeader}>
            <span className={styles.labelMono} style={{ color: "#964900" }}>
              Learner Stories
            </span>
            <h2 className={styles.displayMd}>
              Real Outcomes From Our Odisha Centers
            </h2>
          </div>
        </MotionReveal>

        <div className={styles.storiesGrid}>
          {STORIES.map((story) => (
            <MotionReveal
              key={story.name}
              variant="up"
              delayMs={story.delay}
              className={styles.storyCard}
            >
              <div className={styles.storyTop}>
                <span className={styles.storyQuoteMark} aria-hidden="true">
                  “
                </span>
                <p className={styles.bodyLg} style={{ color: "#1f1b15" }}>
                  {story.quote}
                </p>
              </div>
              <footer className={styles.storyFooter}>
                <p className={styles.titleMd}>{story.name}</p>
                <p className={styles.bodySm} style={{ color: "#45464f" }}>
                  {story.meta}
                </p>
              </footer>
            </MotionReveal>
          ))}
        </div>

        <MotionReveal variant="up" delayMs={100}>
          <div className={styles.quickAccessWrap}>
            <span className={styles.labelMono} style={{ color: "#45464f" }}>
              Quick-Access Institutional Services
            </span>
            <div className={styles.quickAccessGrid}>
              {QUICK_SERVICES.map((svc) => (
                <Link
                  key={svc.label}
                  href={svc.href}
                  className={`${styles.quickAccessCard} ${
                    svc.wideOnMobile ? styles.quickAccessCardWide : ""
                  }`}
                >
                  <span className={styles.labelLg}>{svc.label}</span>
                  <span
                    className={`material-symbols-outlined ${styles.arrowIcon}`}
                    style={{ fontSize: 18, color: svc.color }}
                    aria-hidden="true"
                  >
                    {svc.icon}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
