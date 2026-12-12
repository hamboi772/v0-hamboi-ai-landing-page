const steps = [
  {
    step: "01",
    title: "Choose a starting point",
    description: "Open a chat, record a mood, or begin a journal entry.",
  },
  {
    step: "02",
    title: "Share what feels right",
    description: "Write a few words or talk through one part of your day.",
  },
  {
    step: "03",
    title: "Explore a next step",
    description: "Try a coping idea or find a support resource that feels useful.",
  },
  {
    step: "04",
    title: "Return when you need",
    description: "Come back to the chats and entries you chose to save.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="hm-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />A simple way in</p>
          <div className="hm-section-copy">
            <h2 className="hm-section-title">Start small. Find your own pace.</h2>
            <p className="hm-section-description">
              There is no perfect way to begin. Pick one thing that feels manageable today.
            </p>
          </div>
        </div>

        <div className="hm-step-grid">
          {steps.map((step) => (
            <article className="hm-step" key={step.step}>
              <span className="hm-step-number">{step.step}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
