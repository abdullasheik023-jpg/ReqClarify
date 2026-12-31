import { BriefAnatomySection } from "@/components/landing/brief-anatomy";
import { BriefStrip } from "@/components/landing/brief-strip";
import { CtaSection } from "@/components/landing/cta-section";
import { EngineSection } from "@/components/landing/engine-section";
import { GapAnalysisSection } from "@/components/landing/gap-analysis";
import { HeroSection } from "@/components/landing/hero";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <BriefStrip />
        <HowItWorksSection />
        <GapAnalysisSection />
        <BriefAnatomySection />
        <EngineSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
