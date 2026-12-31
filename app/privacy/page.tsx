import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Shield, Lock, Eye, Trash2, Bell, Users } from "lucide-react"

export const metadata = {
  title: "Privacy Policy | Hamboi AI",
  description: "Learn how Hamboi processes chats and stores signed-in wellness data.",
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-hamboi-purple/10 mb-6">
              <Shield className="h-8 w-8 text-hamboi-purple" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: December 31, 2026</p>
          </div>

          <div className="prose prose-lg max-w-none">
            <div className="bg-hamboi-purple/5 rounded-2xl p-6 mb-8">
              <p className="text-lg font-medium text-hamboi-purple mb-0">
                Your privacy matters. We built Hamboi AI with privacy-first principles because we know how important it
                is for you to have a safe space to express yourself.
              </p>
            </div>

            <section className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="h-6 w-6 text-hamboi-purple" />
                <h2 className="text-2xl font-bold m-0">What We Collect</h2>
              </div>
              <p>We collect minimal information to provide you with the best experience:</p>
              <ul className="space-y-2">
                <li>
                  <strong>Account Information:</strong> Your email address and authentication information when you create an account. Sign-in is handled through Supabase Auth.
                </li>
                <li>
                  <strong>Conversation Data:</strong> Hamboi processes messages when you chat. Signed-in chats are saved in your account history. Guest chats are not added to account history.
                </li>
                <li>
                  <strong>Wellness Data:</strong> When signed in, your mood ratings and optional notes, journal titles and text, mood tags, and timestamps are saved to your account using Supabase.
                </li>
                <li>
                  <strong>Usage Data:</strong> How you interact with the app to improve our service. The reading and sharing tools do not automatically create new reading-progress or referral-tracking records; historical records may still exist.
                </li>
                <li>
                  <strong>Device Information:</strong> Basic device info for app compatibility
                </li>
              </ul>
            </section>

            <section className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Eye className="h-6 w-6 text-hamboi-purple" />
                <h2 className="text-2xl font-bold m-0">How We Use Your Data</h2>
              </div>
              <ul className="space-y-2">
                <li>To provide personalized mental health support</li>
                <li>To let you revisit your mood and journal entries and see your own progress</li>
                <li>To show support resources for some messages that may indicate immediate danger</li>
                <li>To send important updates about the service (optional)</li>
              </ul>
              <p className="mt-4">
                To generate a reply, Hamboi may send your message and recent chat history to an AI provider.
                Depending on the site’s configuration and which service is available, that may be Groq, Cerebras,
                SambaNova, or OpenRouter.
              </p>
              <p className="mt-4">
                Supabase Auth uses Resend to deliver account emails, including sign-up confirmations and password
                reset links. Resend receives your email address, the account message and delivery information.
                On our current free plan, email content and logs are retained for up to 30 days and stored in
                the United States. We do not include journal entries, mood notes or chat messages in these emails.
              </p>
            </section>

            <section className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-6 w-6 text-hamboi-purple" />
                <h2 className="text-2xl font-bold m-0">How We Protect Your Data</h2>
              </div>
              <p>
                Chats are not end-to-end encrypted. Hamboi uses Supabase to store signed-in chat history and requires a
                signed-in account to open its saved chats. You can remove a conversation from that history in the chat interface. Journal entries and mood check-ins require sign-in and are stored separately from chat history. The website's offline cache is limited to public static assets. Deleting a saved chat does not necessarily remove data already processed by an AI provider.
              </p>
            </section>

            <section className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Users className="h-6 w-6 text-hamboi-purple" />
                <h2 className="text-2xl font-bold m-0">For Users Under 13</h2>
              </div>
              <p>
                Hamboi is designed for teenagers aged 13–19. Our terms require verifiable parental consent for users under 13. Do not use the service until that consent has been arranged.
              </p>
              <h3 className="text-lg font-semibold mt-6">Guidance for teenagers and guardians</h3>
              <ul className="space-y-2">
                <li>If you are under 18, review the terms with your parent or guardian.</li>
                <li>Share only information you are comfortable sending; avoid names, addresses, and other identifying details.</li>
                <li>Parents and guardians can contact us with privacy questions or requests; we must consider applicable privacy rights and verify authority before disclosing data.</li>
                <li>We never target advertising to minors</li>
              </ul>
            </section>

            <section className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Trash2 className="h-6 w-6 text-hamboi-purple" />
                <h2 className="text-2xl font-bold m-0">Your Rights</h2>
              </div>
              <p>You can contact us to exercise your privacy rights:</p>
              <ul className="space-y-2">
                <li>
                  <strong>Access:</strong> Request a copy of all your data
                </li>
                <li>
                  <strong>Delete:</strong> You can delete saved chats and journal entries in the app. Contact us to request removal of mood data or deletion of your account and associated data.
                </li>
                <li>
                  <strong>Export:</strong> Request a copy of your saved conversation history
                </li>
                <li>
                  <strong>Object or opt out:</strong> Contact us about optional data processing and applicable privacy rights
                </li>
              </ul>
              <p className="mt-4">
                To exercise these rights, contact us at{" "}
                <a href="mailto:hamboimindcare.help@gmail.com" className="text-hamboi-purple hover:underline">
                  hamboimindcare.help@gmail.com
                </a>
              </p>
            </section>

            <section className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <Bell className="h-6 w-6 text-hamboi-purple" />
                <h2 className="text-2xl font-bold m-0">Crisis Situations</h2>
              </div>
              <p>
                For some messages that suggest immediate danger, the chat may show support resources. Hamboi chat
                does not contact crisis services on your behalf and may not recognize every crisis. If you are in immediate danger, contact local emergency services or go to the nearest emergency department.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
              <p>Questions about privacy? We're here to help.</p>
              <ul className="list-none p-0 space-y-1">
                <li>
                  Email:{" "}
                  <a href="mailto:hamboimindcare.help@gmail.com" className="text-hamboi-purple hover:underline">
                    hamboimindcare.help@gmail.com
                  </a>
                </li>
                <li>Address: Lagos, Nigeria</li>
              </ul>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
