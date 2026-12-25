import HeroSection from "@/components/landing/HeroSection";
import JourneySection from "@/components/landing/JourneySection";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingMotion from "@/components/landing/LandingMotion";
import { SidesSection } from "@/components/landing/LandingSections";
import PhotoWall from "@/components/landing/PhotoWall";

export default function LandingPage() {
  return (
    <LandingMotion>
      <LandingHeader />
      <main>
        <HeroSection />
        <PhotoWall />
        <JourneySection />
        <SidesSection />
      </main>
      <LandingFooter />
    </LandingMotion>
  );
}
