import Link from "next/link";
import styles from "./homepage.module.css";

const CENTERS = [
  {
    name: "Jajpur — Binjharpur Center",
    address: "At-Bidapada, PO-Sayedpur, Jajpur, Odisha 755027",
    status: "Admissions Open",
  },
  {
    name: "Cuttack — City Training Hub",
    address: "Link Road, Cuttack, Odisha",
    status: "Upcoming Batch",
  },
  {
    name: "Bhubaneswar — Partner Center",
    address: "Saheed Nagar, Bhubaneswar, Odisha",
    status: "Enquiry Open",
  },
];

export function CentersSection() {
  return (
    <section className={styles.sectionAlt}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Find a training center near you.</h2>
            <p>Learn in person at an authorized KSDF center across Odisha.</p>
          </div>
          <Link href="/centers" className={styles.btnSecondary}>All centers</Link>
        </div>

        <div style={{ marginBottom: "1.5rem", borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
          <img
            src="/images/odisha-map.jpg"
            alt="Map of KSDF training centers in Odisha"
            style={{ width: "100%", height: "auto", maxHeight: "420px", objectFit: "contain", display: "block" }}
            width={1120}
            height={420}
          />
        </div>

        <div className={styles.grid3}>
          {CENTERS.map((center) => (
            <article key={center.name} className={styles.card}>
              <span className={styles.tag}>{center.status}</span>
              <h3>{center.name}</h3>
              <p>{center.address}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
