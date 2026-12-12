"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Frown, Heart, Meh, Smile, X } from "lucide-react"
import { toast } from "sonner"

const moods = [
  { icon: Heart, label: "Great", value: 5 },
  { icon: Smile, label: "Good", value: 4 },
  { icon: Meh, label: "Okay", value: 3 },
  { icon: Frown, label: "Not good", value: 2 },
  { icon: AlertCircle, label: "Bad", value: 1 },
]

export function DailyCheckIn() {
  const [isAvailable, setIsAvailable] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [userId] = useState(() => {
    if (typeof window === "undefined") return ""
    let id = localStorage.getItem("hamboi_user_id")
    if (!id) {
      id = `user_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
      localStorage.setItem("hamboi_user_id", id)
    }
    return id
  })

  useEffect(() => {
    const today = new Date().toDateString()
    const hasCheckedIn = localStorage.getItem("hamboi_last_checkin") === today
    const wasDismissed = localStorage.getItem("hamboi_checkin_dismissed") === today
    setIsAvailable(!hasCheckedIn && !wasDismissed)
  }, [])

  const dismissForToday = () => {
    localStorage.setItem("hamboi_checkin_dismissed", new Date().toDateString())
    setIsAvailable(false)
    setIsOpen(false)
  }

  const handleMoodSelect = async (value: number) => {
    if (saving || saved) return
    setSelectedMood(value)
    setSaving(true)

    try {
      const response = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, mood_value: value, note: null }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) throw new Error(data.error || "Mood could not be saved")

      localStorage.setItem("hamboi_last_checkin", new Date().toDateString())
      setSaved(true)
      setIsAvailable(false)
      toast.success("Mood saved. You can revisit your check-ins in your space.")
    } catch (error) {
      console.error("Mood save error:", error)
      toast.error("Your mood could not be saved. Please try again.")
      setSelectedMood(null)
    } finally {
      setSaving(false)
    }
  }

  if (!isAvailable && !isOpen) return null

  return (
    <div className="hm-checkin">
      {isOpen && (
        <section className="hm-checkin-panel" id="daily-check-in-panel" aria-labelledby="daily-check-in-title">
          <div className="hm-checkin-heading">
            <div>
              <h2 id="daily-check-in-title">How are you feeling today?</h2>
              <p>Take a moment to check in with yourself</p>
            </div>
            <button className="hm-icon-button" onClick={() => setIsOpen(false)} aria-label="Close check-in">
              <X size={17} aria-hidden="true" />
            </button>
          </div>

          {!saved ? (
            <>
              <div className="hm-mood-options" role="group" aria-label="Choose how you feel">
                {moods.map((mood) => {
                  const Icon = mood.icon
                  return (
                    <button
                      key={mood.value}
                      className={selectedMood === mood.value ? "hm-mood-option is-selected" : "hm-mood-option"}
                      onClick={() => handleMoodSelect(mood.value)}
                      disabled={saving}
                      aria-pressed={selectedMood === mood.value}
                    >
                      <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
                      <span>{mood.label}</span>
                    </button>
                  )
                })}
              </div>
              <div className="hm-checkin-footer">
                <span>{saving ? "Saving your check-in…" : "There is no right or wrong answer"}</span>
                <button onClick={() => setIsOpen(false)} disabled={saving}>Later</button>
              </div>
            </>
          ) : (
            <p className="hm-checkin-success">Mood saved. Thanks for taking a moment for yourself.</p>
          )}

          {!saved && (
            <button className="hm-checkin-dismiss" onClick={dismissForToday} disabled={saving}>
              Don&apos;t show this today
            </button>
          )}
        </section>
      )}

      {isAvailable && !saved && (
        <button
          className="hm-checkin-trigger"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="daily-check-in-panel"
        >
          {isOpen ? <X size={16} aria-hidden="true" /> : <Heart size={16} strokeWidth={1.7} aria-hidden="true" />}
          {isOpen ? "Close check-in" : "Daily check-in"}
        </button>
      )}
    </div>
  )
}
