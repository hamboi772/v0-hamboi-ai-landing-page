"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"

export function WelcomeBackModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [username, setUsername] = useState("")

  useEffect(() => {
    const lastVisit = localStorage.getItem("hamboi_last_visit")
    const userName = localStorage.getItem("hamboi_username")
    const visitCount = Number.parseInt(localStorage.getItem("hamboi_visit_count") || "0", 10)

    if (lastVisit && userName) {
      const daysSinceLastVisit = Math.floor((Date.now() - Number.parseInt(lastVisit, 10)) / (1000 * 60 * 60 * 24))
      if (daysSinceLastVisit >= 1) {
        setUsername(userName)
        setIsOpen(true)
      }
    }

    localStorage.setItem("hamboi_last_visit", Date.now().toString())
    localStorage.setItem("hamboi_visit_count", (visitCount + 1).toString())
  }, [])

  if (!isOpen) return null

  return (
    <aside className="hm-return-toast" role="status" aria-live="polite">
      <div>
        <p className="hm-return-title">Good to see you again, {username}</p>
        <p className="hm-return-copy">Pick up wherever you left off</p>
      </div>
      <button className="hm-icon-button" onClick={() => setIsOpen(false)} aria-label="Dismiss welcome message">
        <X size={17} aria-hidden="true" />
      </button>
    </aside>
  )
}
