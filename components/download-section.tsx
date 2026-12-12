import Link from "next/link"

export function DownloadSection() {
  return (
    <section id="download" className="hm-closing-section">
      <div className="hm-container hm-closing-grid">
        <div>
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Your next step can be small</p>
          <h2 className="hm-closing-title" style={{ marginTop: 24 }}>
            Check in, write a little, or start a conversation
          </h2>
          <p className="hm-closing-copy">
            Pick the kind of support that feels right today. You can explore the tools whenever you are ready.
          </p>
        </div>
        <div className="hm-closing-action">
          <Link className="hm-button" href="/features">Explore Hamboi</Link>
          <Link className="hm-button hm-button--secondary" href="/donate" style={{ marginTop: 12 }}>
            Support the project
          </Link>
        </div>
      </div>
    </section>
  )
}
