import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MoodTrackerDashboard } from "@/components/mood-tracker-dashboard"
import { JournalManager } from "@/components/journal-manager"
import { ReferralDashboard } from "@/components/referral-dashboard"
import { WellnessAuthGate } from "@/components/wellness-auth-gate"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ArrowLeft, BookOpen, HeartPulse, Share2 } from "lucide-react"
import Link from "next/link"

const wellnessTabs = [
  { value: "mood", label: "Mood tracker", shortLabel: "Mood", icon: HeartPulse },
  { value: "journal", label: "Journal", shortLabel: "Journal", icon: BookOpen },
  { value: "referral", label: "Share & refer", shortLabel: "Share", icon: Share2 },
] as const

const tabClasses = "group min-h-13 min-w-0 flex-col gap-1.5 rounded-[0.875rem] border-transparent bg-transparent px-1 py-2.5 text-xs text-[#C6BFDC] hover:bg-white/[0.05] hover:text-white focus-visible:ring-[#61E6D2]/70 data-[state=active]:border-[#61E6D2]/30 data-[state=active]:bg-[#61E6D2]/10 data-[state=active]:text-[#ADF6E8] sm:min-h-14 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#0B0915] text-[#F8F6FD]">
      <Header />

      <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <Link
          href="/"
          className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-[0.75rem] px-2 text-sm font-medium text-[#C6BFDC] transition hover:text-[#ADF6E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#61E6D2] sm:mb-6"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to home
        </Link>

        <section
          aria-labelledby="wellness-title"
          className="relative isolate mb-6 overflow-hidden rounded-[26px] border border-[#A78BFA]/20 bg-[#171128] px-5 py-7 sm:mb-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.28),transparent_62%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,166,0.09),transparent_52%)]" />
          <div className="relative lg:max-w-[68%]">
            <p className="mb-4 flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-[#ADF6E8] uppercase">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#61E6D2]" />
              Hamboi wellness space
            </p>
            <h1 id="wellness-title" className="max-w-2xl text-balance font-serif text-[clamp(2.65rem,7vw,4.75rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-[#F8F6FD]">
              A little space for yourself
            </h1>
            <p className="mt-4 max-w-[40ch] text-pretty text-base leading-7 text-[#C6BFDC] sm:mt-5 sm:text-lg">
              Check in with how you feel, or give your thoughts a page of their own.
            </p>
          </div>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 280 260" fill="none" className="pointer-events-none absolute -right-3 -top-10 -z-10 hidden h-[340px] w-[360px] lg:block xl:right-2">
            <circle cx="155" cy="137" r="96" stroke="#B79FEA" strokeOpacity=".21" />
            <circle cx="155" cy="137" r="77" stroke="#B79FEA" strokeOpacity=".14" strokeDasharray="3 7" />
            <circle cx="155" cy="137" r="56" stroke="#B79FEA" strokeOpacity=".26" />
            <path d="M72 185c32 30 103 10 150-37 47-47 59-106 27-117-31-10-91 17-137 63-28 28-41 61-32 76" stroke="#8EDFD4" strokeOpacity=".49" strokeWidth="1.5" />
            <path d="M154 105v62m-31-31h62m-53-22 44 44m0-44-44 44" stroke="#D0B9FA" strokeOpacity=".47" strokeLinecap="round" />
            <circle cx="154" cy="136" r="6" fill="#91ECDC" />
            <circle cx="212" cy="157" r="3.5" fill="#91ECDC" />
            <circle cx="97" cy="76" r="3" fill="#C7AAFF" />
            <circle cx="232" cy="72" r="2" fill="#C7AAFF" />
          </svg>
        </section>

        <WellnessAuthGate>
          <Tabs defaultValue="mood" className="min-w-0 gap-5 sm:gap-6">
            <TabsList aria-label="Wellness sections" className="grid h-auto w-full grid-cols-3 gap-1.5 rounded-[1rem] border border-[#A78BFA]/15 bg-[#171128] p-1.5 sm:max-w-xl">
              {wellnessTabs.map(({ value, label, shortLabel, icon: Icon }) => (
                <TabsTrigger key={value} value={value} aria-label={label} className={tabClasses}>
                  <Icon aria-hidden="true" className="size-4 text-[#BEA7EF] group-data-[state=active]:text-[#61E6D2] sm:size-5" />
                  <span className="sm:hidden">{shortLabel}</span>
                  <span className="hidden sm:inline">{label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="mood" className="mt-0 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#61E6D2]">
              <MoodTrackerDashboard />
            </TabsContent>
            <TabsContent value="journal" className="mt-0 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#61E6D2]">
              <JournalManager />
            </TabsContent>
            <TabsContent value="referral" className="mt-0 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#61E6D2]">
              <ReferralDashboard />
            </TabsContent>
          </Tabs>
        </WellnessAuthGate>
      </main>

      <Footer />
    </div>
  )
}
