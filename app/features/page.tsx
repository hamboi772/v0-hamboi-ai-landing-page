import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MoodTrackerDashboard } from "@/components/mood-tracker-dashboard"
import { JournalManager } from "@/components/journal-manager"
import { ReferralDashboard } from "@/components/referral-dashboard"
import { WellnessAuthGate } from "@/components/wellness-auth-gate"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ArrowLeft, Sparkles } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#06080F] text-[#F5F5F5]">
      <Header />

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <Link href="/" className="inline-flex">
          <Button variant="ghost" className="mb-6 rounded-xl text-[#A5A5A5] transition hover:bg-white/[0.04] hover:text-[#F5F5F5]">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to home
          </Button>
        </Link>

        <section className="relative mb-8 overflow-hidden rounded-[26px] border border-white/[0.07] bg-[radial-gradient(ellipse_at_top_left,rgba(12,242,200,0.11),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(124,58,237,0.09),transparent_38%),#0D1120] px-5 py-8 sm:px-9 sm:py-10">
          <div className="relative max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#0CF2C8]/20 bg-[#0CF2C8]/[0.06] px-3 py-1.5 text-xs font-medium text-[#9FEFE1]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Your space, your pace
            </div>
            <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-[#F5F5F5] sm:text-6xl">
              Your Wellness
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#A5A5A5] sm:text-base">
              Check in with yourself, make room for your thoughts, and notice the little moments along the way.
            </p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#0CF2C8]/[0.07] sm:h-72 sm:w-72" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-8 h-40 w-40 rounded-full border border-[#C084FC]/[0.08] sm:h-52 sm:w-52" />
        </section>

        <WellnessAuthGate>
          <Tabs defaultValue="mood" className="space-y-6">
            <TabsList aria-label="Wellness sections" className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#0D1120] p-1.5">
              <TabsTrigger value="mood" className="min-h-11 shrink-0 rounded-xl px-4 text-sm text-[#A5A5A5] transition hover:text-white data-[state=active]:bg-[#0CF2C8] data-[state=active]:font-semibold data-[state=active]:text-[#06080F]">
                Mood tracker
              </TabsTrigger>
              <TabsTrigger value="journal" className="min-h-11 shrink-0 rounded-xl px-4 text-sm text-[#A5A5A5] transition hover:text-white data-[state=active]:bg-[#0CF2C8] data-[state=active]:font-semibold data-[state=active]:text-[#06080F]">
                Journal
              </TabsTrigger>
              <TabsTrigger value="referral" className="min-h-11 shrink-0 rounded-xl px-4 text-sm text-[#A5A5A5] transition hover:text-white data-[state=active]:bg-[#0CF2C8] data-[state=active]:font-semibold data-[state=active]:text-[#06080F]">
                Share & refer
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mood" className="mt-0 focus-visible:outline-none">
              <MoodTrackerDashboard />
            </TabsContent>
            <TabsContent value="journal" className="mt-0 focus-visible:outline-none">
              <JournalManager />
            </TabsContent>
            <TabsContent value="referral" className="mt-0 focus-visible:outline-none">
              <ReferralDashboard />
            </TabsContent>
          </Tabs>
        </WellnessAuthGate>
      </main>

      <Footer />
    </div>
  )
}
