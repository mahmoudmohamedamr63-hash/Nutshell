import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/landing/Hero";
import { Subjects } from "@/components/landing/Subjects";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { AppPreview } from "@/components/landing/AppPreview";
import { MeetOurBoard } from "@/components/landing/MeetOurBoard";
import { FinalCta } from "@/components/landing/FinalCta";
import { ScrollAnimations } from "@/components/landing/ScrollAnimations";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <ScrollAnimations />
      <Navbar />
      <main>
        <Hero />
        <Subjects />
        <HowItWorks />
        <AppPreview />
        <MeetOurBoard />
        <FinalCta />
      </main>
      <Footer variant="full" tone="light" />
    </div>
  );
}
