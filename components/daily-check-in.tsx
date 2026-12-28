"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import type { AuthChangeEvent, Session } from "@supabase/supabase-js"
import { Heart, Smile, Meh, Frown, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

const moods = [
  { icon: Heart, label: "Great", color: "text-green-500", value: 5 },
  { icon: Smile, label: "Good", color: "text-blue-500", value: 4 },
  { icon: Meh, label: "Okay", color: "text-yellow-500", value: 3 },
  { icon: Frown, label: "Not Good", color: "text-orange-500", value: 2 },
  { icon: AlertCircle, label: "Bad", color: "text-red-500", value: 1 },
]

type AuthState = "checking" | "guest" | "signed-in" | "unavailable"

export function DailyCheckIn() {
  const [auth, setAuth] = useState<AuthState>("checking")
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")
  const accountId = useRef<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    if (!supabase) {
      setAuth("unavailable")
      return
    }

    let active = true
    let authChanged = false
    const applyUser = (user: { id: string } | null) => {
      const nextId = user?.id ?? null
      if (accountId.current !== nextId) {
        accountId.current = nextId
        setSelectedMood(null)
        setSaving(false)
        setSaved(false)
        setError("")
      }
      setAuth(nextId ? "signed-in" : "guest")
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
      if (!active || event === "INITIAL_SESSION") return
      authChanged = true
      applyUser(session?.user ?? null)
    })

    void supabase.auth.getUser().then(
      ({ data, error: authError }: { data: { user: { id: string } | null }; error?: unknown }) => {
        if (active && !authChanged) applyUser(authError ? null : data.user)
      },
      () => {
        if (active && !authChanged) applyUser(null)
      },
    )

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    try { localStorage.removeItem("hamboi_last_checkin") } catch {}
    const timer = window.setTimeout(() => setShowCheckIn(true), 5000)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setShowCheckIn(false), 2000)
    return () => window.clearTimeout(timer)
  }, [saved])

  async function handleMoodSelect(value: number) {
    const savingFor = accountId.current
    if (auth !== "signed-in" || !savingFor || saving || saved) return
    setSelectedMood(value)
    setError("")
    setSaving(true)

    try {
      const response = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood_value: value }),
      })
      if (accountId.current !== savingFor) return
      if (response.status === 401) {
        accountId.current = null
        setSaving(false)
        setSelectedMood(null)
        setAuth("guest")
        setError("Your session expired. Sign in to save a mood.")
        return
      }
      if (!response.ok || !(await response.json()).success) {
        setError("We couldn’t save your mood. Please try again.")
        return
      }
      if (accountId.current !== savingFor) return
      setSaved(true)
      toast.success("Mood saved. You can see it in your dashboard.")
    } catch {
      if (accountId.current === savingFor) setError("We couldn’t save your mood. Please try again.")
    } finally {
      if (accountId.current === savingFor) {
        setSaving(false)
        setSelectedMood(null)
      }
    }
  }

  if (!showCheckIn || auth === "checking" || auth === "unavailable") return null

  return (
    <div role="region" aria-label="Daily mood check-in" className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-hamboi-dark-card border-2 border-hamboi-purple/40 rounded-2xl shadow-2xl shadow-hamboi-purple/20 p-5 sm:p-6 z-50 animate-in slide-in-from-bottom duration-300">
      {auth === "guest" ? (
        <>
          <h3 className="text-lg font-bold text-white mb-2">Sign in to check in</h3>
          <p className="text-sm text-hamboi-text-muted mb-4">Sign in to save a mood and see it in your wellness dashboard.</p>
          <Button asChild className="w-full">
            <Link href="/features">Sign in</Link>
          </Button>
        </>
      ) : (
        <>
          <h3 className="text-lg font-bold text-white mb-2">How are you feeling today?</h3>
          <p className="text-sm text-hamboi-text-muted mb-4">Take a moment to check in with yourself.</p>
          <div className="grid grid-cols-5 gap-1 mb-4" aria-busy={saving}>
            {moods.map((mood) => {
              const Icon = mood.icon
              return (
                <button
                  key={mood.value}
                  type="button"
                  onClick={() => void handleMoodSelect(mood.value)}
                  disabled={saving || saved}
                  className={`flex min-h-11 flex-col items-center gap-1 rounded-xl px-1 py-2 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hamboi-purple disabled:cursor-not-allowed disabled:opacity-70 ${selectedMood === mood.value ? "ring-2 ring-hamboi-purple" : ""}`}
                >
                  <Icon className={`h-5 w-5 ${mood.color}`} aria-hidden="true" />
                  <span className="text-xs text-center">{mood.label}</span>
                </button>
              )
            })}
          </div>
        </>
      )}
      {saving && <p role="status" className="text-sm text-hamboi-text-muted">Saving your mood…</p>}
      {saved && <p role="status" className="text-sm text-hamboi-text-muted">Mood saved.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
      {!saving && !saved && (
        <Button type="button" onClick={() => setShowCheckIn(false)} variant="ghost" className="mt-2 w-full text-sm text-hamboi-text-muted hover:bg-white/10 hover:text-white">
          Maybe later
        </Button>
      )}
    </div>
  )
}
