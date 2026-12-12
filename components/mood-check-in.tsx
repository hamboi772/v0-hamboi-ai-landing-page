"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { MOODS, getMood } from "@/lib/wellness"

interface MoodCheckInProps {
  disabled: boolean
  onSaved: () => void
}

export function MoodCheckIn({ disabled, onSaved }: MoodCheckInProps) {
  const [selectedValue, setSelectedValue] = useState<number | null>(null)
  const [note, setNote] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const selectedMood = selectedValue === null ? undefined : getMood(selectedValue)

  const selectMood = (value: number) => {
    setSelectedValue(value)
    setSavedMessage(null)
  }

  const handleSave = async () => {
    if (!selectedMood) return
    setIsSaving(true)
    try {
      const response = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood_value: selectedMood.value, note: note.trim() || null }),
      })
      if (response.status === 401) {
        toast.error("Sign in through Hamboi chat to save your mood.")
        return
      }
      const result = await response.json()
      if (!result.success) {
        toast.error(result.error || "Couldn't save your mood. Try again.")
        return
      }
      setSavedMessage("Logged. You showed up for yourself today.")
      setSelectedValue(null)
      setNote("")
      onSaved()
    } catch {
      toast.error("Something went wrong. Try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const feedbackText = savedMessage ?? selectedMood?.message ?? null

  return (
    <fieldset
      disabled={disabled}
      className="rounded-xl border border-border bg-surface p-5 disabled:opacity-60 sm:p-8"
    >
      <legend className="font-serif text-3xl leading-tight text-balance text-foreground sm:text-4xl">
        How are you feeling right now?
      </legend>
      <p className="mt-2 text-muted-foreground">Pick the one closest to today. There is no wrong choice.</p>

      <div className="mt-6 grid grid-cols-5 gap-2 sm:gap-3">
        {MOODS.map((mood) => {
          const isSelected = selectedMood?.value === mood.value
          return (
            <button
              key={mood.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => selectMood(mood.value)}
              className={cn(
                "flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border px-1 py-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wellness motion-safe:transition-colors",
                isSelected
                  ? "border-wellness bg-wellness/10 text-wellness"
                  : "border-border bg-surface-input text-foreground hover:border-wellness/40",
              )}
            >
              <span aria-hidden="true" className="text-3xl sm:text-4xl">
                {mood.emoji}
              </span>
              <span className="text-xs font-medium sm:text-sm">{mood.label}</span>
            </button>
          )
        })}
      </div>

      <p
        aria-live="polite"
        className={cn(
          "mt-5 min-h-6 text-muted-foreground italic leading-relaxed",
          savedMessage && "text-wellness not-italic",
        )}
      >
        {feedbackText}
      </p>

      <div className="mt-6">
        <label htmlFor="mood-note" className="mb-2 block text-sm font-medium text-muted-foreground">
          Add a note (optional)
        </label>
        <Textarea
          id="mood-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What's going on? What's on your mind?"
          rows={3}
          className="resize-none border-border bg-surface-input text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="mt-6 flex justify-end">
        <Button
          type="button"
          onClick={handleSave}
          disabled={!selectedMood || isSaving}
          className="min-h-11 bg-wellness px-6 font-semibold text-background hover:bg-wellness/90"
        >
          {isSaving ? "Saving..." : "Save mood"}
        </Button>
      </div>
    </fieldset>
  )
}
