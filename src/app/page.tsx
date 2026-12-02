import { AboutSection } from "@/components/sections/AboutSection";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { DivisionsSection } from "@/components/sections/DivisionsSection";
import { EventsSection } from "@/components/sections/EventsSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyLyckSection } from "@/components/sections/WhyLyckSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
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
