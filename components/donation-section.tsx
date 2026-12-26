import { Heart } from "lucide-react"

export function DonationSection() {
  return (
    <section
      id="donation-section"
      className="w-full py-20 px-4 bg-gradient-to-br from-[#0f0a1e] via-[#1a1a3e] to-[#0f0a1e]"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-hamboi-green/30 border border-hamboi-green/50 rounded-full text-hamboi-green text-sm font-bold mb-4">
            <Heart className="h-4 w-4" />
            <span>Support Our Mission</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-hamboi-green via-hamboi-purple to-hamboi-green">
              Support Hamboi Mindcare
            </span>
          </h2>
          <p className="text-white/80 text-lg leading-relaxed">
            Help us keep Hamboi free for all teens who need mental health support
          </p>
        </div>

        <div className="bg-[#1E1B2E] backdrop-blur-sm rounded-3xl shadow-xl p-8 mb-8 border-2 border-hamboi-purple/40 smooth-hover">
          <div className="text-center space-y-5">
            <a href="/donate" className="inline-flex rounded-xl bg-hamboi-purple px-6 py-3 font-bold text-white">
              Donate via Paystack
            </a>
            <p className="break-words text-white">
              Donation questions?{" "}
              <a className="text-hamboi-green underline" href="mailto:hamboimindcare.support@gmail.com">
                hamboimindcare.support@gmail.com
              </a>
            </p>
          </div>
        </div>

        <p className="text-center text-white/80 text-lg font-medium animate-pulse-soft">
          Thank you for supporting mental wellness
        </p>
      </div>
    </section>
  )
}
