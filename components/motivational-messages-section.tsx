"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

const messages = [
  { message: "You're stronger than you think, and braver than you believe.", author: "Arowolo Hamzat" },
  { message: "It's okay to not be okay. Healing isn't linear, and that's perfectly normal.", author: "Alebiosu Hassan" },
  { message: "Your mental health is a priority, not an inconvenience.", author: "Shittu Robiu" },
  { message: "Small steps forward are still progress. Be proud of how far you've come.", author: "Edu Maruf" },
  { message: "You don't have to be positive all the time. It's okay to feel your feelings.", author: "Bada Fareeah" },
  { message: "Asking for help is a sign of strength, not weakness.", author: "Martins Zayd" },
  { message: "You are not your thoughts. You are the observer of your thoughts.", author: "Arikawe Aleeyah" },
  { message: "Be gentle with yourself. You're doing the best you can.", author: "Asaolu Tomiwa" },
  { message: "Your story isn't over yet. Tomorrow is a new chapter.", author: "Alli Aaliyah" },
  { message: "You matter. Your feelings matter. You are worthy of love and support.", author: "Yusuf Bareerah" },
  { message: "Progress, not perfection. Every small win counts.", author: "Abiodun AbdulHameed" },
  { message: "It takes courage to grow up and become who you really are.", author: "E.E. Cummings" },
]

export function MotivationalMessagesSection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const currentMessage = messages[currentIndex]

  const move = (step: number) => {
    setCurrentIndex((index) => (index + step + messages.length) % messages.length)
  }

  return (
    <section className="hm-section hm-quote-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Words to keep close</p>
          <div className="hm-section-copy">
            <h2 className="hm-section-title">A reminder for today</h2>
          </div>
        </div>

        <div className="hm-quote-grid">
          <span className="hm-quote-mark" aria-hidden="true">“</span>
          <figure style={{ margin: 0 }}>
            <blockquote className="hm-quote-text" aria-live="polite">
              {currentMessage.message}
            </blockquote>
            <figcaption className="hm-quote-author">{currentMessage.author}</figcaption>
          </figure>
          <div className="hm-quote-controls">
            <button className="hm-icon-button" onClick={() => move(-1)} aria-label="Previous message">
              <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <button className="hm-icon-button" onClick={() => move(1)} aria-label="Next message">
              <ChevronRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
