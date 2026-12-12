import Link from "next/link"

export function AboutUsSection() {
  return (
    <section className="hm-section hm-section--surface">
      <div className="hm-container hm-about-grid">
        <div className="hm-about-intro">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Built in Nigeria, for Africa</p>
          <h2 className="hm-section-title" style={{ marginTop: 24 }}>
            A youth-led support project, started in Nigeria
          </h2>
          <p className="hm-section-description">
            Hamboi Mindcare began with a simple idea: young people deserve practical ways to talk about their wellbeing.
            Its roots are in Nigeria, and its focus is teenagers across Africa.
          </p>
          <Link className="hm-button hm-button--secondary" href="/about" style={{ marginTop: 24 }}>
            Read about Hamboi
          </Link>
        </div>

        <div className="hm-about-details" aria-label="About Hamboi Mindcare">
          <div className="hm-about-detail">
            <strong>Nigeria</strong>
            <span>Where Hamboi began</span>
          </div>
          <div className="hm-about-detail">
            <strong>African teens</strong>
            <span>Who the project is here for</span>
          </div>
        </div>
      </div>
    </section>
  )
}
