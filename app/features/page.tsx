import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MoodTrackerDashboard } from "@/components/mood-tracker-dashboard"
import { JournalManager } from "@/components/journal-manager"
import { ReferralDashboard } from "@/components/referral-dashboard"
import { WellnessAuthGate } from "@/components/wellness-auth-gate"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function FeaturesPage() {
  return (
    <div className="hm-app-page">
      <Header />

      <main className="hm-container hm-app-main">
        <Link href="/" className="hm-app-breadcrumb">
          <ArrowLeft size={16} strokeWidth={1.7} aria-hidden="true" />
          Back to home
        </Link>

        <section className="hm-app-intro" aria-labelledby="wellness-title">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />A space to check in</p>
          <div>
            <h1 id="wellness-title">Your wellness</h1>
            <p>Check in with yourself, make room for your thoughts, and notice the little moments along the way.</p>
          </div>
        </section>

        <WellnessAuthGate>
          <Tabs defaultValue="mood" className="hm-app-tabs">
            <TabsList aria-label="Wellness sections" className="hm-wellness-tabs">
              <TabsTrigger value="mood" className="hm-wellness-tab">Mood tracker</TabsTrigger>
              <TabsTrigger value="journal" className="hm-wellness-tab">Journal</TabsTrigger>
              <TabsTrigger value="referral" className="hm-wellness-tab">Share &amp; refer</TabsTrigger>
            </TabsList>

            <TabsContent value="mood" className="hm-wellness-content">
              <MoodTrackerDashboard />
            </TabsContent>
            <TabsContent value="journal" className="hm-wellness-content">
              <JournalManager />
            </TabsContent>
            <TabsContent value="referral" className="hm-wellness-content">
              <ReferralDashboard />
            </TabsContent>
          </Tabs>
        </WellnessAuthGate>
      </main>

      <Footer />
    </div>
  )
}
