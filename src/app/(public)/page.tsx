import { Suspense } from "react";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { DivisionsSection } from "@/components/sections/DivisionsSection";
import { EventsSection } from "@/components/sections/EventsSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomepageEventPopup } from "@/components/sections/HomepageEventPopup";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { PublicBanners } from "@/components/sections/PublicBanners";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyLyckSection } from "@/components/sections/WhyLyckSection";

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <HomepageEventPopup />
      </Suspense>
      <HeroSection />
      <PublicBanners placement="homepage_hero" />
      <AboutSection />
      <DivisionsSection />
      <ServicesSection />
      <EventsSection />
      <PortfolioSection />
      <WhyLyckSection />
      <ContactCtaSection />
    </>
  );
}
