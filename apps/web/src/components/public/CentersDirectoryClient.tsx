"use client";

import { useState } from "react";
import Link from "next/link";
import type { CenterItem, DistrictName } from "@/data/publicCatalog";
import styles from "./innerPages.module.css";

export type CenterDirectoryItem = CenterItem & { status?: string };

const STATUS_BY_DISTRICT: Record<DistrictName, string> = {
  Jajpur: "Admissions Open",
  Cuttack: "Upcoming Batch",
  Bhubaneswar: "Enquiry Open",
};

interface CentersDirectoryClientProps {
  centers: CenterDirectoryItem[];
  initialDistrict?: "All" | DistrictName;
}

const DISTRICTS: Array<"All" | DistrictName> = [
  "All",
  "Jajpur",
  "Cuttack",
  "Bhubaneswar",
];

export function CentersDirectoryClient({
  centers,
  initialDistrict = "All",
}: CentersDirectoryClientProps) {
  const [city, setCity] = useState<"All" | DistrictName>(initialDistrict);

  const filtered =
    city === "All" ? centers : centers.filter((c) => c.district === city);

  const flagship =
    filtered.find((c) => c.district === "Jajpur") ?? undefined;
  const others = flagship
    ? filtered.filter((c) => c.id !== flagship.id)
    : filtered;

  return (
    <>
      <section className={styles.toolbarSection}>
        <div className={styles.container}>
          <div
            role="tablist"
            aria-label="Filter centers by city"
            className={styles.filterRow}
          >
            {DISTRICTS.map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={city === d}
                onClick={() => setCity(d)}
                className={`${styles.filterPill} ${
                  city === d ? styles.filterPillActive : ""
                }`}
              >
                {d === "All" ? `All Centers (${centers.length})` : d}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionSurface}>
        <div className={styles.container}>
          <div key={city} className={styles.grid12}>
            {flagship ? (
              <article className={styles.featuredRowCard}>
                <div className={styles.featuredImgWrap}>
                  <img
                    src="/images/stitch/center_jajpur_campus.jpg"
                    alt={`${flagship.name} in ${flagship.district}, Odisha`}
                    className={styles.featuredImg}
                  />
                  <span className={styles.pillOverlayGreen}>
                    {flagship.status ?? STATUS_BY_DISTRICT[flagship.district]}
                  </span>
                </div>
                <div className={styles.featuredBody}>
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 12 }}
                  >
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#964900" }}
                    >
                      Flagship Headquarters · {flagship.district}
                    </span>
                    <h2 className={styles.headlineLg}>{flagship.name}</h2>
                    <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                      {flagship.address}
                    </p>
                    <div className={styles.miniInfoGrid}>
                      <div className={styles.miniInfoBox}>
                        <span
                          className={styles.labelMonoTight}
                          style={{ color: "#45464f" }}
                        >
                          Facilities
                        </span>
                        <p
                          className={styles.bodySm}
                          style={{ color: "#0b1f4d", marginTop: 2 }}
                        >
                          {flagship.facilities.length > 0
                            ? flagship.facilities.join(" · ")
                            : "40-Seat Computer Lab · IoT Workbench · Solar Rooftop Rig"}
                        </p>
                      </div>
                      <div className={styles.miniInfoBox}>
                        <span
                          className={styles.labelMonoTight}
                          style={{ color: "#45464f" }}
                        >
                          Helpline
                        </span>
                        <p
                          className={styles.labelMonoTight}
                          style={{ color: "#0b1f4d", marginTop: 2 }}
                        >
                          {flagship.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className={styles.cardFooter}>
                    <span className={styles.bodySm} style={{ color: "#45464f" }}>
                      Morning &amp; Afternoon Batches
                    </span>
                    <Link href="/inquire" className={styles.btnNavy}>
                      <span>Book Campus Visit</span>
                      <span
                        className={`material-symbols-outlined ${styles.arrowIcon}`}
                        style={{ fontSize: 18 }}
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            ) : null}

            {others.map((center) => (
              <article
                key={center.id}
                className={`${styles.halfCard} ${styles.halfCardPadded}`}
              >
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div className={styles.metaSplit}>
                    <span
                      className={styles.labelMonoTight}
                      style={{ color: "#964900" }}
                    >
                      {center.district}
                    </span>
                    <span
                      className={styles.labelMonoTight}
                      style={{
                        color:
                          center.district === "Bhubaneswar"
                            ? "#056e00"
                            : "#0b1f4d",
                      }}
                    >
                      {center.status ?? STATUS_BY_DISTRICT[center.district]}
                    </span>
                  </div>
                  <h2 className={styles.headlineMd}>{center.name}</h2>
                  <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                    {center.address}
                  </p>
                  {center.facilities.length > 0 ? (
                    <p className={styles.bodySm} style={{ color: "#45464f" }}>
                      Facilities: {center.facilities.join(" · ")}
                    </p>
                  ) : null}
                </div>

                <div className={styles.cardFooter}>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#0b1f4d" }}
                  >
                    {center.phone}
                  </span>
                  <Link href="/inquire" className={styles.cardArrowLink}>
                    <span>Book Visit</span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
