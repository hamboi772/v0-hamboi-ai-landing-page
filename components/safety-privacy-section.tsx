import { Lock, Shield, AlertTriangle, MessageCircle, CheckCircle } from "lucide-react"

const safetyFeatures = [
  {
    icon: Lock,
    title: "Saved Chats",
    description: "When you sign in to chat, Hamboi saves the conversation to your account.",
  },
  {
    icon: Shield,
    title: "How Replies Work",
    description: "Hamboi may send your message and recent messages to an AI provider to generate a reply.",
  },
  {
    icon: AlertTriangle,
    title: "Crisis Resources",
    description: "Hamboi may offer help resources, but cannot recognize every crisis or contact emergency services for you.",
  },
  {
    icon: MessageCircle,
    title: "Guest Chat",
    description: "Hamboi does not add guest chats to account history.",
  },
]

export function SafetyPrivacySection() {
  return (
    <section id="safety" className="py-20 lg:py-28 bg-gradient-to-b from-hamboi-dark-bg via-[#1a1a3e] to-hamboi-dark-bg">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-6">
              <h2 className="text-5xl md:text-6xl font-black text-white leading-tight">
                How Hamboi Handles Chats
              </h2>
              <p className="text-lg md:text-xl text-hamboi-text-muted leading-relaxed">
                Guest and signed-in chats may both use an outside AI provider. Share only what you’re comfortable sending.
              </p>
            </div>

            <div className="space-y-4">
              {safetyFeatures.map((feature) => (
                <div key={feature.title} className="flex items-start gap-4 p-5 rounded-2xl bg-hamboi-dark-card border border-hamboi-purple/40 hover:border-hamboi-purple/70 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-hamboi-purple/30 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="h-6 w-6 text-hamboi-green" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{feature.title}</h3>
                    <p className="text-hamboi-text-muted text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative bg-gradient-to-br from-hamboi-dark-card to-[#232342] rounded-3xl p-8 border border-hamboi-purple/40">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-hamboi-purple to-hamboi-green flex items-center justify-center flex-shrink-0">
                    <Lock className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Before You Chat</h3>
                    <p className="text-hamboi-text-muted">What you can do</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    "Avoid sharing full names, addresses, or other identifying details",
                    "Use guest chat to keep the conversation out of Hamboi account history",
                    "Delete a conversation from your saved chats when you no longer want it there",
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-hamboi-green flex-shrink-0" />
                      <span className="text-white text-sm font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
