import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoldenHeroBand } from "@/components/public/GoldenHeroBand";
import {
  CentersDirectoryClient,
  type CenterDirectoryItem,
} from "@/components/public/CentersDirectoryClient";
import { buildCmsMetadata, getPublishedCmsPage } from "@/server/cms/queries";
import { CENTERS, type DistrictName } from "@/data/publicCatalog";
import homeStyles from "@/components/home/homepage.module.css";
import styles from "@/components/public/innerPages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCmsPage("centers");
  return buildCmsMetadata(cms);
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function getCenters(): Promise<CenterDirectoryItem[]> {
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
          phone: "+91 6728 240 112",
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

const VALID_DISTRICTS: Array<"All" | DistrictName> = [
  "All",
  "Jajpur",
  "Cuttack",
  "Bhubaneswar",
];

interface CentersPageProps {
  searchParams: Promise<{ district?: string }>;
}

async function CentersDirectoryLoader({ searchParams }: CentersPageProps) {
  const params = await searchParams;
  const rawDistrict = params.district ?? "All";
  const initialDistrict: "All" | DistrictName = VALID_DISTRICTS.includes(
    rawDistrict as "All" | DistrictName
  )
    ? (rawDistrict as "All" | DistrictName)
    : "All";

  const centers = await getCenters();
  return (
    <CentersDirectoryClient
      centers={centers}
      initialDistrict={initialDistrict}
    />
  );
}

export default async function CentersPage({ searchParams }: CentersPageProps) {
  const cms = await getPublishedCmsPage("centers");
  return (
    <div className={homeStyles.page}>
      <Navbar />
      <main className={homeStyles.main}>
        <GoldenHeroBand
          kicker={cms.heroKicker}
          title={
            <>
              {cms.heroTitle}{" "}
              {cms.heroHighlight ? (
                <span className={styles.saffron}>{cms.heroHighlight}</span>
              ) : null}
            </>
          }
          lead={cms.heroLead}
          aside={
            <div className={styles.heroStatCard}>
              <span className={styles.labelMonoTight} style={{ color: "#f58220" }}>
                Visiting Hours
              </span>
              <p
                className={styles.titleMd}
                style={{ color: "#ffffff", marginTop: 4 }}
              >
                {cms.contactHours}
              </p>
              <p
                className={styles.bodySm}
                style={{ color: "#dbe1ff", marginTop: 4 }}
              >
                Walk-in counseling available at all 3 centers.
              </p>
            </div>
          }
        />

        <Suspense
          fallback={<CentersDirectoryClient centers={CENTERS} initialDistrict="All" />}
        >
          <CentersDirectoryLoader searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
