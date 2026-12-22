import { Suspense } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CENTERS, type DistrictName } from "@/data/publicCatalog";
import styles from "./centers.module.css";

type PublicCenter = (typeof CENTERS)[number];

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function getCenters(): Promise<PublicCenter[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/public/centers`, {
      cache: "no-store",
    });
    if (!res.ok) return CENTERS;
    const data = (await res.json()) as {
      centers?: Array<{
        id: string;
        code: string;
        name: string;
        admission_enabled: boolean;
      }>;
    };
    if (!data.centers || data.centers.length === 0) return CENTERS;
    return data.centers.map((c) => {
      const fallback = CENTERS.find(
        (fc) => fc.name.toLowerCase() === c.name.toLowerCase()
      );
      return (
        fallback ?? {
          id: c.id,
          district: "Jajpur",
          name: c.name,
          status: c.admission_enabled ? "Admissions Open" : "Enquiry Open",
          address: `${c.code} · Odisha`,
          phone: "+91 00000 00000",
          hours: "Mon–Sat · 9:00 AM – 6:00 PM",
          facilities: [],
          programs: [],
        }
      );
    });
  } catch {
    return CENTERS;
  }
}

const DISTRICTS: Array<"All" | DistrictName> = [
  "All",
  "Jajpur",
  "Cuttack",
  "Bhubaneswar",
];

interface CentersPageProps {
  searchParams: Promise<{ district?: string }>;
}

async function CentersDirectory({ searchParams }: CentersPageProps) {
  const params = await searchParams;
  const rawDistrict = params.district ?? "All";
  const activeDistrict: "All" | DistrictName = DISTRICTS.includes(
    rawDistrict as "All" | DistrictName
  )
    ? (rawDistrict as "All" | DistrictName)
    : "All";

  const allCenters = await getCenters();
  const filteredCenters =
    activeDistrict === "All"
      ? allCenters
      : allCenters.filter((center) => center.district === activeDistrict);

  return (
    <div className={styles.container}>
      <div className={styles.filterBar}>
        <nav className={styles.filterLinks} aria-label="District filter">
          {DISTRICTS.map((district) => {
            const isActive = activeDistrict === district;
            const href =
              district === "All"
                ? "/centers"
                : `/centers?district=${encodeURIComponent(district)}`;
            return (
              <Link
                key={district}
                href={href}
                className={`${styles.filterLink} ${
                  isActive ? styles.filterLinkActive : ""
                }`}
              >
                {district}
              </Link>
            );
          })}
        </nav>
        <p className={styles.resultCount}>
          Showing {filteredCenters.length}{" "}
          {filteredCenters.length === 1 ? "center" : "centers"}
        </p>
      </div>

      <div className={styles.grid}>
        {filteredCenters.map((center) => (
          <article key={center.id} className={styles.card}>
            <div>
              <span className={styles.districtBadge}>{center.district}</span>
              <h2 className={styles.cardTitle}>{center.name}</h2>
              <p className={styles.address}>{center.address}</p>
              <p className={styles.infoLine}>
                <strong>Phone:</strong> {center.phone}
              </p>
              <p className={styles.infoLine}>
                <strong>Hours:</strong> {center.hours}
              </p>

              <div className={styles.tagGroup}>
                {center.facilities.map((facility) => (
                  <span key={facility} className={styles.tag}>
                    {facility}
                  </span>
                ))}
              </div>
            </div>

            <Link href="/inquire" className={styles.cardLink}>
              Book a Center Visit →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function CentersPage({ searchParams }: CentersPageProps) {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.container}>
            <span className={styles.eyebrow}>Training Centers</span>
            <h1 className={styles.title}>
              Labs &amp; Counseling Hubs Across Odisha
            </h1>
            <p className={styles.subtitle}>
              Visit a KSDF training center near you for hands-on lab access,
              program counseling, and batch registration.
            </p>
          </div>
        </section>

        <section className={styles.directorySection}>
          <Suspense fallback={<div className={styles.container}>Loading centers...</div>}>
            <CentersDirectory searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
      <Footer />
    </div>
  );
}
