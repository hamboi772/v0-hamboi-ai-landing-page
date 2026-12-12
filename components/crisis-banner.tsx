"use client"

import { useState } from "react"
import { Phone, X } from "lucide-react"

export function CrisisBanner() {
  const [isVisible, setIsVisible] = useState(true)
  if (!isVisible) return null

  return (
    <aside className="hm-crisis-banner" aria-label="Crisis support contacts">
      <div className="hm-container hm-crisis-inner">
        <div className="hm-crisis-links">
          <span className="hm-crisis-label">Need urgent support?</span>
          <a href="tel:08091116264">Nigeria: 0809 111 6264</a>
          <a href="tel:988">988 Suicide &amp; Crisis Lifeline</a>
        </div>
        <button
          className="hm-crisis-close"
          onClick={() => setIsVisible(false)}
          aria-label="Close crisis support banner"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
