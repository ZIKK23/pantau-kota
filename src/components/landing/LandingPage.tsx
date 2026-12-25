import HeroSection from "@/components/landing/HeroSection";
import JourneySection from "@/components/landing/JourneySection";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingHeader from "@/components/landing/LandingHeader";
import { SidesSection } from "@/components/landing/LandingSections";

export default function LandingPage() {
  return (
    <div className="relative w-full bg-surface font-sans selection:bg-primary/20">
      <LandingHeader />
      <main>
        <HeroSection />
        <JourneySection />
        <SidesSection />
      </main>
      <LandingFooter />
    </div>
  );
}
