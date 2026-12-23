import { HomeWidget } from "@/components/home-widget"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { MissionStatement } from "@/components/mission-statement"
import { FeaturesSection } from "@/components/features-section"
import { CrisisBanner } from "@/components/crisis-banner"
import { DonationSection } from "@/components/donation-section"
import { MentalHealthResources } from "@/components/mental-health-resources"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { DailyWellnessTipWrapper } from "@/components/daily-wellness-tip-wrapper"
import { SafetyPrivacySection } from "@/components/safety-privacy-section"
import { AboutUsSection } from "@/components/about-us-section"
import { OurStorySection } from "@/components/our-story-section"
import { BooksSection } from "@/components/books-section"
import { SurveySection } from "@/components/survey-section"
import { MotivationalMessagesSection } from "@/components/motivational-messages-section"
import { FAQSection } from "@/components/faq-section"
import { DownloadSection } from "@/components/download-section"
import { Footer } from "@/components/footer"
import { InstallPrompt } from "@/components/install-prompt"
import { WelcomeBackModal } from "@/components/welcome-back-modal"
import { ShareAppModal } from "@/components/share-app-modal"
import { DailyCheckIn } from "@/components/daily-check-in"
import { ReferralTracker } from "@/components/referral-tracker"
import { ScrollRevealProvider } from "@/components/scroll-reveal-provider"

export const metadata = {
  verification: { google: "dVisXXGE04nZvAAd6cPr__R5XsYMb1wzTlpidZyMVx0" },
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <ScrollRevealProvider />
      <CrisisBanner />
      <Header />
      <HeroSection />
      <MissionStatement />
      <HomeWidget><DailyWellnessTipWrapper /></HomeWidget>
      <FeaturesSection />
      <AboutUsSection />
      <HowItWorksSection />
      <OurStorySection />
      <MotivationalMessagesSection />
      <BooksSection />
      <SurveySection />
      <SafetyPrivacySection />
      <MentalHealthResources />
      <FAQSection />
      <DownloadSection />
      <DonationSection />
      <Footer />
      <HomeWidget><InstallPrompt /></HomeWidget>
      <HomeWidget><WelcomeBackModal /></HomeWidget>
      <HomeWidget><ShareAppModal /></HomeWidget>
      <HomeWidget><DailyCheckIn /></HomeWidget>
      <HomeWidget><ReferralTracker /></HomeWidget>
    </main>
  )
}
