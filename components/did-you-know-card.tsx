"use client"

import { useState } from "react"
import { ArrowRight } from "lucide-react"

const reflections = [
  "There is no need to solve the whole day at once. What would help for the next ten minutes?",
  "One honest sentence is enough to begin a journal entry.",
  "You can take a pause before deciding what to do next.",
  "What is one thing you wish someone understood about today?",
  "A feeling can be present without being the whole story.",
  "What would feel like a kind next step for yourself?",
]

export default function DidYouKnowCard() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextReflection = () => {
    setCurrentIndex((index) => (index + 1) % reflections.length)
  }

  return (
    <section className="hm-section hm-reflection-section" aria-labelledby="reflection-heading">
      <div className="hm-container hm-reflection-card">
        <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />A small moment to check in</p>
        <p className="hm-reflection-label" id="reflection-heading">A thought to carry with you</p>
        <p className="hm-reflection-text" aria-live="polite">{reflections[currentIndex]}</p>
        <button className="hm-reflection-next" onClick={nextReflection}>
          Another thought
          <ArrowRight size={16} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
