import type { ReactNode } from "react";
import styles from "./innerPages.module.css";

interface GoldenHeroBandProps {
  kicker: string;
  title: ReactNode;
  lead: string;
  aside?: ReactNode;
}

export function GoldenHeroBand({
  kicker,
  title,
  lead,
  aside,
}: GoldenHeroBandProps) {
  return (
    <section className={styles.heroBand}>
      <div className={styles.container}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <span className={styles.heroKicker}>{kicker}</span>
            <h1 className={styles.heroTitle}>{title}</h1>
            <p className={styles.heroLead}>{lead}</p>
          </div>
          {aside ? <div className={styles.heroAside}>{aside}</div> : null}
        </div>
      </div>

      {/* Signature Golden Horizon Chevron-Prism Transition */}
      <div className={styles.heroChevron} aria-hidden="true">
        <svg
          className={styles.heroChevronSvg}
          viewBox="0 0 1440 64"
          fill="none"
          preserveAspectRatio="none"
        >
          <path d="M0 64 L0 44 L520 44 L610 10 L1440 10 L1440 64 Z" fill="#FFF8F2" />
          <path
            d="M0 44 L520 44 L610 10 L1440 10"
            stroke="#F58220"
            strokeWidth="3"
            className={styles.strokeSaffron}
          />
          <path
            d="M512 51 L604 17 L860 17"
            stroke="#138808"
            strokeWidth="2"
            strokeOpacity="0.8"
            className={styles.strokeEmerald}
          />
        </svg>
      </div>
    </section>
  );
}
