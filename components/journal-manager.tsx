"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

const PROMPTS = [
  "What's one small thing that went okay today?",
  "What are you carrying right now that you wish you could put down?",
  "Who made you feel seen recently?",
  "What would you tell a friend going through what you're going through?",
  "What does a good day look like for you?",
  "What's something you're proud of that nobody noticed?",
  "What feeling have you been avoiding lately?",
  "What do you need more of right now?",
]

const MOOD_TAGS = [
  { emoji: "🤩", label: "Amazing" },
  { emoji: "😊", label: "Good" },
  { emoji: "😐", label: "Okay" },
  { emoji: "😔", label: "Low" },
  { emoji: "😭", label: "Awful" },
  { emoji: "😤", label: "Frustrated" },
  { emoji: "😌", label: "Calm" },
  { emoji: "🙏", label: "Grateful" },
]

interface JournalEntry {
  id: string
  title: string
  content: string
  mood_tag: string | null
  created_at: string
  updated_at: string
}

export function JournalManager() {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loadingEntries, setLoadingEntries] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null)
  const [deleteEntry, setDeleteEntry] = useState<string | null>(null)
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [promptIdx, setPromptIdx] = useState(0)
  const [formData, setFormData] = useState({ title: "", content: "", mood_tag: "" })

  useEffect(() => { void fetchEntries() }, [])

  const fetchEntries = async () => {
    try {
      const res = await fetch("/api/journal")
      const data = await res.json()
      if (!res.ok || !data.success) {
        const message = data.error || "Couldn’t load journal entries"
        console.error("[v0] Failed to fetch journal entries:", message)
        toast.error(message)
        return
      }
      setEntries(Array.isArray(data.entries) ? data.entries : [])
    } catch (err) {
      console.error("[v0] Failed to fetch journal entries:", err)
      toast.error("Couldn’t load journal entries. Try again.")
    } finally {
      setLoadingEntries(false)
    }
  }

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Add a title and some thoughts first 😊")
      return
    }
    setLoading(true)
    try {
      const url = editingEntry ? `/api/journal/${editingEntry.id}` : "/api/journal"
      const method = editingEntry ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        if (data.entry) {
          setEntries((current) =>
            editingEntry
              ? current.map((entry) => entry.id === data.entry.id ? data.entry : entry)
              : [data.entry, ...current.filter((entry) => entry.id !== data.entry.id)],
          )
        } else {
          void fetchEntries()
        }
        toast.success(editingEntry ? "Entry updated 💜" : "Entry saved 💜")
        setFormData({ title: "", content: "", mood_tag: "" })
        setIsCreating(false)
        setEditingEntry(null)
        setPromptIdx((p) => (p + 1) % PROMPTS.length)
      } else {
        toast.error(data.error || "Couldn't save entry")
      }
    } catch (err) {
      console.error("[v0] Journal save request failed:", err)
      toast.error("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteEntry) return
    try {
      const res = await fetch(`/api/journal/${deleteEntry}`, { method: "DELETE" })
      const data = await res.json()
      if (res.ok && data.success) {
        setEntries((current) => current.filter((entry) => entry.id !== deleteEntry))
        toast.success("Entry deleted")
        setDeleteEntry(null)
      } else {
        toast.error(data.error || "Couldn't delete entry")
      }
    } catch (err) {
      console.error("[v0] Journal delete request failed:", err)
      toast.error("Something went wrong.")
    }
  }

  const startEdit = (entry: JournalEntry) => {
    setEditingEntry(entry)
    setFormData({ title: entry.title, content: entry.content, mood_tag: entry.mood_tag || "" })
    setIsCreating(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const cancelEdit = () => {
    setIsCreating(false)
    setEditingEntry(null)
    setFormData({ title: "", content: "", mood_tag: "" })
  }

  const filteredEntries = entries.filter((entry) => {
    const query = searchQuery.trim().toLowerCase()
    return !query || [entry.title, entry.content, entry.mood_tag || ""].some((value) => value.toLowerCase().includes(query))
  })

  const getMoodEmoji = (tag: string) => {
    const found = MOOD_TAGS.find((m) => m.label.toLowerCase() === tag.toLowerCase())
    return found ? found.emoji : "💜"
  }

  return (
    <div className="min-w-0 space-y-5 font-sans text-[#F8F6FD] sm:space-y-6">
      <section className="min-w-0 overflow-hidden rounded-[24px] border border-[#A78BFA]/20 bg-[#171128] bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.18),transparent_62%)] p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C084FC]">A page for your thoughts</p>
            <h2 className="font-serif text-3xl font-semibold text-[#F8F6FD] sm:text-4xl">Your journal</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#C6BFDC]">A quiet place to put things into words, at your own pace.</p>
          </div>
          {!isCreating && (
            <button
              type="button"
              onClick={() => setIsCreating(true)}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[0.875rem] bg-[#61E6D2] px-5 font-semibold sm:w-auto text-[#0B0915] transition hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#171128]"
            >
              <span aria-hidden="true" className="text-lg">＋</span> New entry
            </button>
          )}
        </div>
        <div className="mt-5 flex items-start gap-2 border-t border-[#A78BFA]/15 pt-4 text-xs leading-5 text-[#C6BFDC]">
          <span aria-hidden="true" className="text-[#61E6D2]">✦</span>
          Entries are saved to your account. Avoid details you would not want stored.
        </div>
      </section>

      {isCreating && (
        <section className="min-w-0 rounded-[24px] border border-[#A78BFA]/20 bg-[#171128] p-4 sm:p-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#61E6D2]">{editingEntry ? "A small edit" : "Take your time"}</p>
              <h3 className="font-serif text-2xl font-semibold text-[#F8F6FD] sm:text-3xl">{editingEntry ? "Edit your entry" : "Start a new entry"}</h3>
              <p className="mt-1 text-sm text-[#A89CBE]">{editingEntry ? "Your changes will be saved to your account." : "This is your space. There’s no perfect way to write."}</p>
            </div>
            <button type="button" onClick={cancelEdit} aria-label="Close editor" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.08] text-xl text-[#C6BFDC] transition hover:border-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2]">×</button>
          </div>

          {!editingEntry && (
            <div className="mb-6 rounded-[1rem] border border-[#7C3AED]/20 bg-[#7C3AED]/[0.08] p-4 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C084FC]">A thought to begin with</p>
              <p className="mt-2 font-serif text-xl leading-snug text-[#F8F6FD]">“{PROMPTS[promptIdx]}”</p>
              <button type="button" onClick={() => setPromptIdx((p) => (p + 1) % PROMPTS.length)} className="mt-3 min-h-9 text-sm font-medium text-[#C084FC] underline decoration-[#C084FC]/30 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2]">
                Give me another prompt
              </button>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="journal-title" className="mb-2 block text-sm font-medium text-[#E6E7EB]">Give this entry a title</label>
              <input
                id="journal-title"
                placeholder="A few words to remember it by"
                value={formData.title}
                onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                className="min-h-12 w-full rounded-[0.875rem] border border-white/[0.08] bg-[#110C20] px-4 py-3 text-sm text-[#F8F6FD] placeholder:text-[#A89CBE] focus:border-[#61E6D2]/60 focus:outline-none focus:ring-2 focus:ring-[#61E6D2]/15"
              />
            </div>
            <div>
              <label htmlFor="journal-content" className="mb-2 block text-sm font-medium text-[#E6E7EB]">Your thoughts</label>
              <textarea
                id="journal-content"
                placeholder="Write freely. You can start anywhere…"
                value={formData.content}
                onChange={(event) => setFormData({ ...formData, content: event.target.value })}
                rows={8}
                className="min-h-48 w-full resize-y rounded-[0.875rem] border border-white/[0.08] bg-[#110C20] px-4 py-4 text-sm leading-7 text-[#F8F6FD] placeholder:text-[#A89CBE] focus:border-[#61E6D2]/60 focus:outline-none focus:ring-2 focus:ring-[#61E6D2]/15"
              />
            </div>
            <fieldset>
              <legend className="mb-3 text-sm font-medium text-[#E6E7EB]">Add a mood tag <span className="font-normal text-[#A89CBE]">(optional)</span></legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {MOOD_TAGS.map((mood) => {
                  const active = formData.mood_tag === mood.label
                  return (
                    <button
                      key={mood.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFormData({ ...formData, mood_tag: active ? "" : mood.label })}
                      className={`flex min-h-12 min-w-0 items-center gap-2 rounded-[0.875rem] border px-2.5 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2] ${active ? "border-[#C084FC]/60 bg-[#7C3AED]/15 text-[#E9D5FF]" : "border-white/[0.07] bg-[#0B0915]/50 text-[#B9BBC4] hover:border-white/20"}`}
                    >
                      <span aria-hidden="true" className="text-lg">{mood.emoji}</span>{mood.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={cancelEdit} className="min-h-12 rounded-[0.875rem] border border-white/[0.1] px-5 text-sm font-medium text-[#D4D5DA] transition hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2]">Cancel</button>
            <button type="button" onClick={handleSave} disabled={loading} className="min-h-12 rounded-[0.875rem] bg-[#61E6D2] px-6 text-sm font-semibold text-[#0B0915] transition hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? "Saving your words…" : editingEntry ? "Save changes" : "Save entry"}
            </button>
          </div>
        </section>
      )}

      <section className="space-y-4">
        {entries.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#C084FC]">Collected moments</p>
              <h3 className="font-serif text-2xl font-semibold text-[#F8F6FD]">Your entries <span className="ml-1 align-middle font-sans text-sm font-normal text-[#A89CBE]">{entries.length}</span></h3>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search journal entries</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search your entries"
                className="min-h-11 w-full rounded-[0.875rem] border border-white/[0.08] bg-[#171128] px-4 text-sm text-[#F8F6FD] placeholder:text-[#A89CBE] focus:border-[#61E6D2]/60 focus:outline-none focus:ring-2 focus:ring-[#61E6D2]/15"
              />
            </label>
          </div>
        )}

        {loadingEntries ? (
          <div role="status" className="rounded-[22px] border border-white/[0.06] bg-[#171128] px-5 py-10 text-center text-sm text-[#A89CBE]">Opening your journal…</div>
        ) : entries.length === 0 && !isCreating ? (
          <div className="rounded-[22px] border border-dashed border-white/[0.12] bg-[#171128]/80 px-5 py-12 text-center sm:py-16">
            <span aria-hidden="true" className="mb-4 block text-4xl">📖</span>
            <h3 className="font-serif text-2xl text-[#F8F6FD]">Your first page is waiting</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#C6BFDC]">Write a little or a lot. This space is here whenever you need it.</p>
            {!isCreating && <button type="button" onClick={() => setIsCreating(true)} className="mt-5 min-h-11 rounded-[0.875rem] border border-[#61E6D2]/30 px-5 text-sm font-semibold text-[#61E6D2] transition hover:bg-[#61E6D2]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2]">Create your first entry</button>}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="rounded-[1rem] border border-white/[0.06] bg-[#171128] px-5 py-8 text-center text-sm text-[#C6BFDC]">No entries match that search. Try another word.</div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => {
              const isExpanded = expandedEntry === entry.id
              const moodEmoji = entry.mood_tag ? getMoodEmoji(entry.mood_tag) : null
              return (
                <article key={entry.id} className={`overflow-hidden rounded-[1rem] border bg-[#171128] transition-colors ${isExpanded ? "border-[#C084FC]/35" : "border-white/[0.07] hover:border-white/[0.13]"}`}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedEntry(isExpanded ? null : entry.id)}
                    className="flex w-full items-start gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#61E6D2] sm:p-5"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[1rem] border border-[#C084FC]/15 bg-[#7C3AED]/[0.1] text-xl" aria-hidden="true">{moodEmoji || "✎"}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-start justify-between gap-2">
                        <span className="break-words [overflow-wrap:anywhere] font-serif text-xl font-semibold text-[#F8F6FD]">{entry.title}</span>
                        <time className="pt-1 text-xs text-[#A89CBE]" dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</time>
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-2">
                        {entry.mood_tag && <span className="rounded-full border border-[#C084FC]/20 bg-[#7C3AED]/[0.08] px-2.5 py-1 text-[11px] font-medium text-[#D8B4FE]">{entry.mood_tag}</span>}
                        {!isExpanded && <span className="line-clamp-2 [overflow-wrap:anywhere] text-left text-sm leading-6 text-[#C6BFDC]">{entry.content}</span>}
                      </span>
                    </span>
                    <span aria-hidden="true" className="pt-1 text-sm text-[#61E6D2]">{isExpanded ? "−" : "+"}</span>
                  </button>
                  {isExpanded && (
                    <div className="border-t border-white/[0.06] px-4 pb-5 pt-4 sm:px-5">
                      <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm leading-7 text-[#D1D2D7]">{entry.content}</p>
                      <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
                        <button type="button" onClick={() => startEdit(entry)} className="min-h-10 rounded-[0.75rem] border border-[#61E6D2]/20 px-4 text-sm font-medium text-[#61E6D2] transition hover:bg-[#61E6D2]/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2]">Edit entry</button>
                        <button type="button" onClick={() => setDeleteEntry(entry.id)} className="min-h-10 rounded-[0.75rem] border border-white/[0.1] px-4 text-sm font-medium text-[#C4A2A2] transition hover:border-[#C084FC]/35 hover:text-[#F0CACA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]">Delete entry</button>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      {deleteEntry && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={() => setDeleteEntry(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="delete-entry-title" className="w-full max-w-sm rounded-[1rem] border border-white/[0.1] bg-[#171128] p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <span aria-hidden="true" className="mb-3 block text-3xl">🗑️</span>
            <h3 id="delete-entry-title" className="font-serif text-2xl text-[#F8F6FD]">Delete this entry?</h3>
            <p className="mt-2 text-sm leading-6 text-[#C6BFDC]">This can’t be undone. Your words will be removed from your journal.</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setDeleteEntry(null)} className="min-h-11 rounded-[0.875rem] border border-white/[0.1] px-4 text-sm text-[#D4D5DA] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61E6D2]">Keep entry</button>
              <button type="button" onClick={handleDelete} className="min-h-11 rounded-[0.875rem] border border-[#C084FC]/25 bg-[#7C3AED]/15 px-4 text-sm font-semibold text-[#E9D5FF] hover:bg-[#7C3AED]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]">Delete entry</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
