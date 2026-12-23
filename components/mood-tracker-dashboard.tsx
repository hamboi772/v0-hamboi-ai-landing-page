"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const moods = [
  { icon: "😭", label: "Awful", value: 1, tone: "#C084FC" },
  { icon: "😔", label: "Low", value: 2, tone: "#A78BFA" },
  { icon: "😐", label: "Okay", value: 3, tone: "#A5B4FC" },
  { icon: "😊", label: "Good", value: 4, tone: "#5EEAD4" },
  { icon: "🤩", label: "Amazing", value: 5, tone: "#61E6D2" },
]

const moodMessages: Record<number, string> = {
  1: "That sounds like a lot to carry. Thanks for checking in with yourself.",
  2: "Feeling low is valid. You showed up for yourself by noticing it.",
  3: "An okay day is still a day you made it through.",
  4: "Good is enough. Let yourself enjoy the good parts.",
  5: "You're glowing today. Take a moment to enjoy that feeling.",
}

type MoodEntry = {
  id: string
  mood_value: number
  note: string | null
  created_at: string
}

const ranges = [7, 30, 90] as const

export function MoodTrackerDashboard() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [note, setNote] = useState("")
  const [saving, setSaving] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([])
  const [selectedRange, setSelectedRange] = useState<(typeof ranges)[number]>(30)
  const [justSaved, setJustSaved] = useState(false)

  useEffect(() => {
    let active = true
    async function loadMoods() {
      try {
        const response = await fetch("/api/moods")
        const data = await response.json()
        if (!response.ok || !data.success) throw new Error(data.error || "Couldn’t load your mood history")
        if (active) setMoodHistory(Array.isArray(data.moods) ? data.moods : [])
      } catch (error) {
        console.error("[v0] Failed to fetch mood history:", error)
        if (active) toast.error(error instanceof Error ? error.message : "Couldn’t load your mood history")
      } finally {
        if (active) setLoadingHistory(false)
      }
    }
    void loadMoods()
    return () => { active = false }
  }, [])

  const filteredHistory = useMemo(() => {
    const cutoff = Date.now() - selectedRange * 24 * 60 * 60 * 1000
    return moodHistory
      .filter((entry) => new Date(entry.created_at).getTime() >= cutoff)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
  }, [moodHistory, selectedRange])

  const chartData = filteredHistory.map((entry) => ({
    date: new Date(entry.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    mood: entry.mood_value,
  }))

  const averageMood = filteredHistory.length
    ? (filteredHistory.reduce((sum, entry) => sum + entry.mood_value, 0) / filteredHistory.length).toFixed(1)
    : null

  const handleSaveMood = async () => {
    if (!selectedMood) {
      toast.error("Choose a mood before saving")
      return
    }
    setSaving(true)
    try {
      const response = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood_value: selectedMood, note: note.trim() || null }),
      })
      const data = await response.json()
      if (!response.ok || !data.success) {
        toast.error(data.error || "Couldn’t save your check-in")
        return
      }
      if (data.mood) setMoodHistory((current) => [...current, data.mood])
      setNote("")
      setSelectedMood(null)
      setJustSaved(true)
      window.setTimeout(() => setJustSaved(false), 3500)
      toast.success("Your check-in is saved")
    } catch (error) {
      console.error("[v0] Mood save request failed:", error)
      toast.error("Something went wrong. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const selectedMoodInfo = moods.find((mood) => mood.value === selectedMood)

  return (
    <div className="grid min-w-0 gap-5 font-sans text-[#F8F6FD] lg:grid-cols-[minmax(0,1.16fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
      <section className="min-w-0 overflow-hidden rounded-[24px] border border-[#A78BFA]/20 bg-[#171128] bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.15),transparent_60%)] p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#61E6D2]">A moment for you</p>
            <h2 className="font-serif text-3xl font-semibold leading-tight text-[#F8F6FD] sm:text-4xl">How are you feeling right now?</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#C6BFDC]">There’s no right answer. Just notice what’s here, one moment at a time.</p>
          </div>
          <span className="rounded-full border border-[#61E6D2]/20 bg-[#61E6D2]/[0.07] px-3 py-1.5 text-xs text-[#9FEFE1]">Just for you</span>
        </div>

        <div role="group" aria-label="Choose how you are feeling" className="mb-5 grid grid-cols-2 gap-2 min-[360px]:grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5">
          {moods.map((mood) => {
            const active = selectedMood === mood.value
            return (
              <button
                key={mood.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedMood(mood.value)}
                className={`group flex min-h-21 min-w-0 flex-col items-center justify-center gap-1.5 rounded-[0.875rem] border px-1.5 py-3 text-center transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171128] ${active ? "border-[#61E6D2]/70 bg-[#61E6D2]/10 shadow-[0_0_24px_rgba(12,242,200,0.08)]" : "border-white/[0.07] bg-[#0B0915]/55 hover:border-white/20 hover:bg-white/[0.04]"}`}
              >
                <span className="text-3xl transition-transform duration-200 group-hover:scale-110" aria-hidden="true">{mood.icon}</span>
                <span className="text-sm font-medium" style={{ color: active ? mood.tone : "#D7D8DE" }}>{mood.label}</span>
                {active && <span className="text-[10px] uppercase tracking-[0.16em] text-[#61E6D2]">Selected</span>}
              </button>
            )
          })}
        </div>

        {selectedMoodInfo && (
          <p aria-live="polite" className="mb-5 rounded-[0.875rem] border border-[#7C3AED]/20 bg-[#7C3AED]/[0.08] px-4 py-3 text-sm leading-6 text-[#D9CCFF]">
            {moodMessages[selectedMoodInfo.value]}
          </p>
        )}
        {justSaved && (
          <p aria-live="polite" className="mb-5 rounded-[0.875rem] border border-[#61E6D2]/20 bg-[#61E6D2]/[0.07] px-4 py-3 text-sm text-[#9FEFE1]">
            Check-in saved. You made a little space for yourself today.
          </p>
        )}

        <label htmlFor="mood-note" className="mb-2 block text-sm font-medium text-[#E6E7EB]">Add a note <span className="font-normal text-[#A89CBE]">(optional)</span></label>
        <textarea
          id="mood-note"
          placeholder="What’s on your mind?"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          className="mb-5 w-full resize-y rounded-[0.875rem] border border-white/[0.08] bg-[#110C20] px-4 py-3 text-sm leading-6 text-[#F8F6FD] placeholder:text-[#A89CBE] focus:border-[#61E6D2]/60 focus:outline-none focus:ring-2 focus:ring-[#61E6D2]/15"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleSaveMood}
            disabled={!selectedMood || saving}
            className="inline-flex min-h-12 items-center justify-center rounded-[0.875rem] bg-[#61E6D2] px-6 font-semibold text-[#0B0915] transition hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#171128] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving your check-in…" : "Save mood"}
          </button>
          <span className="text-xs text-[#A89CBE]">Your mood is a moment, not a measure of you.</span>
        </div>
      </section>

      <section className="min-w-0 rounded-[24px] border border-[#A78BFA]/15 bg-[#171128] p-4 sm:p-6">
        <div className="mb-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C084FC]">Your reflections</p>
            <h3 className="font-serif text-2xl font-semibold text-[#F8F6FD] sm:text-3xl">Mood over time</h3>
            <p className="mt-1 text-sm text-[#A89CBE]">A gentle look back at the moments you’ve checked in.</p>
          </div>
          <div role="group" aria-label="Mood history time range" className="inline-flex max-w-full flex-wrap gap-1 rounded-[0.875rem] border border-white/[0.08] bg-[#0B0915] p-1">
            {ranges.map((range) => (
              <button
                key={range}
                type="button"
                aria-pressed={selectedRange === range}
                onClick={() => setSelectedRange(range)}
                className={`min-h-11 rounded-[0.75rem] px-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2] ${selectedRange === range ? "bg-[#61E6D2]/15 text-[#61E6D2]" : "text-[#C6BFDC] hover:text-white"}`}
              >
                {range} days
              </button>
            ))}
          </div>
        </div>

        {loadingHistory ? (
          <div className="flex h-52 items-center justify-center rounded-[1rem] border border-white/[0.05] bg-[#0B0915]/60 text-sm text-[#A89CBE]" role="status">Loading your check-ins…</div>
        ) : filteredHistory.length === 0 ? (
          <div className="rounded-[1rem] border border-dashed border-white/[0.12] bg-[#0B0915]/50 px-5 py-10 text-center">
            <span className="mb-3 block text-3xl" aria-hidden="true">🌱</span>
            <p className="font-serif text-xl text-[#F8F6FD]">Your story starts with one check-in</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#C6BFDC]">Choose a mood above whenever you feel ready. Over time, these small moments can help you notice how you’ve been feeling.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap gap-3">
              <div className="rounded-[0.875rem] border border-white/[0.06] bg-[#0B0915]/60 px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.15em] text-[#A89CBE]">Check-ins</p>
                <p className="mt-1 text-xl font-semibold text-[#F8F6FD]">{filteredHistory.length}</p>
              </div>
              {averageMood && (
                <div className="rounded-[0.875rem] border border-[#61E6D2]/15 bg-[#61E6D2]/[0.05] px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.15em] text-[#A89CBE]">Average mood</p>
                  <p className="mt-1 text-xl font-semibold text-[#61E6D2]">{averageMood}<span className="ml-1 text-xs font-normal text-[#A89CBE]">/ 5</span></p>
                </div>
              )}
            </div>
            {filteredHistory.length > 1 ? (
              <div className="h-56 min-w-0 w-full rounded-[1rem] border border-white/[0.05] bg-[#0B0915]/45 p-3 sm:h-72 sm:p-5">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                    <CartesianGrid strokeDasharray="3 6" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: "#A89CBE", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: "#A89CBE", fontSize: 11 }} axisLine={false} tickLine={false} width={34} />
                    <Tooltip
                      contentStyle={{ background: "#171128", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 14, color: "#F8F6FD", fontSize: 13 }}
                      formatter={(value: number) => {
                        const mood = moods.find((item) => item.value === value)
                        return [mood ? mood.label : value, "Mood"]
                      }}
                    />
                    <Line type="monotone" dataKey="mood" stroke="#61E6D2" strokeWidth={3} dot={{ r: 4, fill: "#61E6D2", stroke: "#171128", strokeWidth: 2 }} activeDot={{ r: 7, fill: "#C084FC", stroke: "#171128", strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex min-h-40 items-center gap-4 rounded-[1rem] border border-white/[0.05] bg-[#0B0915]/45 p-5">
                <span className="text-3xl" aria-hidden="true">{moods.find((mood) => mood.value === filteredHistory[0].mood_value)?.icon}</span>
                <div>
                  <p className="font-medium text-[#F8F6FD]">One moment at a time</p>
                  <p className="mt-1 text-sm leading-6 text-[#C6BFDC]">Add another check-in on a different day to begin seeing your mood history here.</p>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {filteredHistory.length > 0 && (
        <section className="min-w-0 rounded-[24px] border border-[#A78BFA]/15 bg-[#171128] p-4 sm:p-6 lg:col-span-2">
          <div className="mb-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C084FC]">Little moments</p>
            <h3 className="font-serif text-2xl font-semibold text-[#F8F6FD]">Recent check-ins</h3>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {[...filteredHistory].reverse().slice(0, 7).map((entry) => {
              const mood = moods.find((item) => item.value === entry.mood_value)
              return (
                <article key={entry.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[1rem] border border-white/[0.07] bg-[#0B0915] text-2xl" aria-hidden="true">{mood?.icon || "😐"}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-[#F8F6FD]">{mood?.label || "Check-in"}</p>
                      <time className="text-xs text-[#A89CBE]" dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</time>
                    </div>
                    {entry.note && <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#C6BFDC]">{entry.note}</p>}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
