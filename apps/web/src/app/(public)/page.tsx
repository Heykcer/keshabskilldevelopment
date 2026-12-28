import type { Metadata } from "next";
import styles from "@/components/home/homepage.module.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { CoursesSection } from "@/components/home/CoursesSection";
import { PracticeSection } from "@/components/home/PracticeSection";
import { AdmissionsStepsSection } from "@/components/home/AdmissionsStepsSection";
import { CentersSection } from "@/components/home/CentersSection";
import { StoriesSection } from "@/components/home/StoriesSection";
import { PartnerSection } from "@/components/home/PartnerSection";
import { buildCmsMetadata, getPublishedCmsPage } from "@/server/cms/queries";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCmsPage("home");
  return buildCmsMetadata(cms);
}

export default async function HomePage() {
  const cms = await getPublishedCmsPage("home");
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <HeroSection cms={cms} />
        <CoursesSection />
        <PracticeSection />
        <AdmissionsStepsSection />
        <CentersSection />
        <StoriesSection />
        <PartnerSection cms={cms} />
      </main>
      <Footer />
    </div>
  );
}
