import styles from "@/components/home/homepage.module.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { CoursesSection } from "@/components/home/CoursesSection";
import { AdmissionsStepsSection } from "@/components/home/AdmissionsStepsSection";
import { PracticeSection } from "@/components/home/PracticeSection";
import { CentersSection } from "@/components/home/CentersSection";
import { StoriesSection } from "@/components/home/StoriesSection";
import { FaqSection } from "@/components/home/FaqSection";
import { PartnerSection } from "@/components/home/PartnerSection";

export default function HomePage() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main>
        <HeroSection />
        <CoursesSection />
        <AdmissionsStepsSection />
        <PracticeSection />
        <CentersSection />
        <StoriesSection />
        <FaqSection />
        <PartnerSection />
      </main>
      <Footer />
    </div>
  );
}
