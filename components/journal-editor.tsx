"use client"

import { useState } from "react"
import { toast } from "sonner"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { JOURNAL_MOOD_TAGS, JOURNAL_PROMPTS, type JournalEntry } from "@/lib/wellness"

interface JournalEditorProps {
  entry: JournalEntry | null
  onCancel: () => void
  onSaved: () => void
}

export function JournalEditor({ entry, onCancel, onSaved }: JournalEditorProps) {
  const [title, setTitle] = useState(entry?.title ?? "")
  const [content, setContent] = useState(entry?.content ?? "")
  const [moodTag, setMoodTag] = useState(entry?.mood_tag ?? "")
  const [promptIndex, setPromptIndex] = useState(0)
  const [isSaving, setIsSaving] = useState(false)

  const isEditing = entry !== null
  const headingId = "journal-editor-heading"

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Add a title and some thoughts first.")
      return
    }
    setIsSaving(true)
    try {
      const response = await fetch(entry ? `/api/journal/${entry.id}` : "/api/journal", {
        method: entry ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, mood_tag: moodTag }),
      })
      if (response.status === 401) {
        toast.error("Sign in through Hamboi chat to save your journal entries.")
        return
      }
      const result = await response.json()
      if (!result.success) {
        toast.error(result.error || "Couldn't save your entry. Try again.")
        return
      }
      toast.success(isEditing ? "Entry updated." : "Entry saved.")
      onSaved()
    } catch {
      toast.error("Something went wrong. Try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form
      aria-labelledby={headingId}
      onSubmit={(event) => {
        event.preventDefault()
        void handleSave()
      }}
      className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-8"
    >
      <div>
        <h2 id={headingId} className="font-serif text-3xl text-foreground">
          {isEditing ? "Edit entry" : "New entry"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This is your private space. Only your signed-in account can read what you write here.
        </p>
      </div>

      {!isEditing ? (
        <div className="space-y-3 rounded-lg border border-wellness/20 bg-wellness/5 p-4">
          <p className="font-serif text-xl italic leading-snug text-foreground">{JOURNAL_PROMPTS[promptIndex]}</p>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setPromptIndex((index) => (index + 1) % JOURNAL_PROMPTS.length)}
            className="-ml-3 min-h-11 text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            <RefreshCw aria-hidden="true" />
            Try another prompt
          </Button>
        </div>
      ) : null}

      <div>
        <label htmlFor="journal-title" className="mb-2 block text-sm font-medium text-muted-foreground">
          Title
        </label>
        <Input
          id="journal-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What is this entry about?"
          className="min-h-11 border-border bg-surface-input text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div>
        <label htmlFor="journal-content" className="mb-2 block text-sm font-medium text-muted-foreground">
          Your thoughts
        </label>
        <Textarea
          id="journal-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write freely. There are no wrong answers here."
          rows={8}
          className="resize-y border-border bg-surface-input text-base leading-relaxed text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium text-muted-foreground">
          How are you feeling while writing this? (optional)
        </legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {JOURNAL_MOOD_TAGS.map((option) => {
            const isSelected = moodTag === option.label
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setMoodTag(isSelected ? "" : option.label)}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 focus-visible:outline-2 focus-visible:outline-wellness motion-safe:transition-colors",
                  isSelected
                    ? "border-wellness-violet bg-wellness-violet/10 text-wellness-violet"
                    : "border-border bg-surface-input text-muted-foreground hover:text-foreground",
                )}
              >
                <span aria-hidden="true" className="text-xl">
                  {option.emoji}
                </span>
                <span className="text-xs font-medium">{option.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} className="min-h-11 border-border px-6">
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="min-h-11 bg-wellness px-6 font-semibold text-background hover:bg-wellness/90"
        >
          {isSaving ? "Saving..." : isEditing ? "Update entry" : "Save entry"}
        </Button>
      </div>
    </form>
  )
}
