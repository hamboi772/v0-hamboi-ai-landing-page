import Link from "next/link"
import Image from "next/image"

const founderHighlights = [
  "2025 FIRST Global Bronze Medalist",
  "2026 FIRST Global Bronze Medal — Engineering Documentation",
  "Team Nigeria",
  "Dr. Mae Jemison Award",
]

export function OurStorySection() {
  return (
    <section id="our-story" className="hm-section">
      <div className="hm-container hm-story-grid">
        <div className="hm-founder-image">
          <Image
            src="/images/abiodun-abdulhameed.jpg"
            alt="Abiodun Abdulhameed Abolarinwa, founder of Hamboi Mindcare"
            width={720}
            height={900}
            sizes="(max-width: 720px) 100vw, 42vw"
          />
        </div>

        <div className="hm-founder-copy">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Our story</p>
          <h2 className="hm-section-title" style={{ marginTop: 24 }}>
            Built from a need to be heard
          </h2>
          <p className="hm-section-description">
            Hamboi started with a question: why can it be so hard to talk about how you feel? Abiodun built it because
            he wanted the kind of support he wished he had at 15.
          </p>

          <blockquote className="hm-founder-quote">
            “I built Hamboi because I needed it too.”
          </blockquote>

          <p className="hm-kicker" style={{ marginTop: 28 }}>Hope And Mind Balance: Outreach Initiative</p>

          <div className="hm-founder-badges" aria-label="Founder highlights">
            {founderHighlights.map((highlight) => (
              <span className="hm-founder-badge" key={highlight}>{highlight}</span>
            ))}
          </div>

          <Link className="hm-button hm-button--secondary" href="/about/article" style={{ marginTop: 28 }}>
            Read the full story
          </Link>
        </div>
      </div>
    </section>
  )
}
