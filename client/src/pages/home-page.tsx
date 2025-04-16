import { Link } from "wouter";
import { PublicHeader } from "@/components/ui/public-header";
import { PublicFooter } from "@/components/ui/public-footer";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { VideoShowcase } from "@/components/landing/video-showcase";
import { Testimonials } from "@/components/landing/testimonials";
import { PricingNew } from "@/components/landing/pricing-new";
import { FinalCTA } from "@/components/landing/final-cta";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <main className="flex-grow">
        <Hero />
        <Features />
        <HowItWorks />
        <VideoShowcase />
        <Testimonials />
        <PricingNew />
        <FinalCTA />
      </main>
      <PublicFooter />
    </div>
  );
}
