import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeaturedProjects from "@/components/FeaturedProjects";
import MicroAppsSection from "@/components/MicroAppsSection";
import TimelineSection from "@/components/TimelineSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FeaturedProjects />
        <MicroAppsSection />
        <TimelineSection />
        <div id="notebooks" />
      </main>
      <Footer />
    </>
  );
}
