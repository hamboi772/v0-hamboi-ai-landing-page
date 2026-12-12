import { BookOpen, HeartHandshake, Phone, ShieldCheck } from "lucide-react"
import Link from "next/link"

const safetyFeatures = [
  {
    icon: ShieldCheck,
    title: "Your account, your saved space",
    description: "Sign in to return to the chats and journal entries you have saved.",
  },
  {
    icon: BookOpen,
    title: "Support beyond the app",
    description: "Find crisis lines and counseling contacts, including Nigeria-specific services.",
  },
  {
    icon: HeartHandshake,
    title: "Share at your own pace",
    description: "You can choose what feels comfortable to write or talk about.",
  },
]

export function SafetyPrivacySection() {
  return (
    <section id="safety" className="hm-section hm-section--surface">
      <div className="hm-container hm-safety-grid">
        <div className="hm-safety-main">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Care with clear limits</p>
          <h2 className="hm-section-title" style={{ marginTop: 24 }}>
            A supportive tool, with people at the heart of care
          </h2>
          <p className="hm-section-description">
            Hamboi can help you reflect and find a starting point. It is not a therapist, medical provider, or emergency service.
          </p>
          <Link className="hm-button hm-button--secondary" href="/privacy" style={{ marginTop: 24 }}>
            Read the privacy details
          </Link>
        </div>

        <div className="hm-safety-list">
          {safetyFeatures.map((feature) => (
            <article className="hm-safety-item" key={feature.title}>
              <feature.icon size={18} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </article>
          ))}
        </div>

        <aside className="hm-safety-note">
          <strong>Need urgent help?</strong>
          <p>
            If you or someone else may be in immediate danger, call <a href="tel:112">112</a> or
            {" "}<a href="tel:767">767</a> in Lagos.
          </p>
          <Link href="/resources">See support resources</Link>
        </aside>
      </div>
    </section>
  )
}
