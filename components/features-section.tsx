import { BookOpen, Compass, Heart, LineChart, MessageCircle, Phone } from "lucide-react"

const features = [
  {
    icon: MessageCircle,
    title: "Talk it through",
    description: "Start with a chat when you need somewhere to put your thoughts into words.",
    size: "wide",
  },
  {
    icon: LineChart,
    title: "Check in with yourself",
    description: "Record how today feels and revisit the patterns you notice.",
    size: "small",
  },
  {
    icon: BookOpen,
    title: "Write it down",
    description: "Keep journal entries you can open, edit, or return to later.",
    size: "small",
  },
  {
    icon: Compass,
    title: "Try one next step",
    description: "Explore practical ways to handle stress and strong feelings.",
    size: "third",
  },
  {
    icon: Phone,
    title: "Find support nearby",
    description: "Browse crisis lines and counseling resources, including contacts in Nigeria.",
    size: "third",
  },
  {
    icon: Heart,
    title: "Made with lived experience",
    description: "A youth-led idea shaped by the need for more honest conversations.",
    size: "third",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="hm-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />What you can do here</p>
          <div className="hm-section-copy">
            <h2 className="hm-section-title">Tools for checking in, writing, and finding support</h2>
            <p className="hm-section-description">
              Choose the kind of support that fits the moment. You can start with one small thing.
            </p>
          </div>
        </div>

        <div className="hm-feature-grid">
          {features.map((feature) => (
            <article key={feature.title} className={`hm-feature-card hm-feature-card--${feature.size}`}>
              <span className="hm-feature-icon">
                <feature.icon size={19} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
