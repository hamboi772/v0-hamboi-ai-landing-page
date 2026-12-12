"use client"

import { useState } from "react"
import useSWR from "swr"
import { toast } from "sonner"
import { Plus } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { JournalEditor } from "@/components/journal-editor"
import { JournalEntryCard } from "@/components/journal-entry-card"
import { AuthRequiredError, fetchWellnessJson, type JournalEntry } from "@/lib/wellness"

interface JournalResponse {
  success: boolean
  entries: JournalEntry[]
}

export function JournalManager() {
  const { data, error, isLoading, mutate } = useSWR<JournalResponse>(
    "/api/journal",
    (url: string) => fetchWellnessJson<JournalResponse>(url),
    { shouldRetryOnError: false },
  )
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const authRequired = error instanceof AuthRequiredError
  const loadFailed = Boolean(error) && !authRequired
  const entries = data?.entries ?? []

  const openNewEditor = () => {
    setEditingEntry(null)
    setIsEditorOpen(true)
  }

  const openEditor = (entry: JournalEntry) => {
    setEditingEntry(entry)
    setIsEditorOpen(true)
  }

  const closeEditor = () => {
    setIsEditorOpen(false)
    setEditingEntry(null)
  }

  const handleSaved = () => {
    closeEditor()
    void mutate()
  }

  const handleDelete = async () => {
    if (!pendingDeleteId) return
    const deletingId = pendingDeleteId
    setPendingDeleteId(null)
    try {
      const response = await fetch(`/api/journal/${deletingId}`, { method: "DELETE" })
      if (response.status === 401) {
        toast.error("Sign in through Hamboi chat to manage saved entries.")
        return
      }
      const result = await response.json()
      if (!result.success) {
        toast.error("Couldn't delete that entry. Try again.")
        return
      }
      toast.success("Entry deleted.")
      if (expandedId === deletingId) setExpandedId(null)
      await mutate()
    } catch {
      toast.error("Something went wrong. Try again.")
    }
  }

  return (
    <section aria-labelledby="journal-heading" className="space-y-8 font-sans text-foreground">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id="journal-heading" className="font-serif text-3xl text-foreground">
            Your journal
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Write what is on your mind, then come back to it whenever you need.
          </p>
        </div>
        {!isEditorOpen ? (
          <Button
            type="button"
            onClick={openNewEditor}
            disabled={authRequired}
            className="min-h-11 bg-wellness px-5 font-semibold text-background hover:bg-wellness/90"
          >
            <Plus aria-hidden="true" />
            New entry
          </Button>
        ) : null}
      </div>

      {authRequired ? (
        <p role="status" className="rounded-lg border border-border bg-surface px-4 py-3 text-muted-foreground">
          Sign in through Hamboi chat to view or save private journal entries.
        </p>
      ) : null}

      {loadFailed ? (
        <p role="alert" className="rounded-lg border border-border bg-surface px-4 py-3 text-muted-foreground">
          We couldn&apos;t load your entries. Refresh the page to try again.
        </p>
      ) : null}

      {isEditorOpen ? (
        <JournalEditor key={editingEntry?.id ?? "new"} entry={editingEntry} onCancel={closeEditor} onSaved={handleSaved} />
      ) : null}

      {!authRequired && isLoading ? (
        <p role="status" className="text-muted-foreground">
          Loading your entries...
        </p>
      ) : null}

      {!authRequired && !isLoading && !loadFailed && entries.length === 0 && !isEditorOpen ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center sm:p-8">
          <p className="font-serif text-2xl text-foreground">Your journal is empty for now</p>
          <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted-foreground">
            Start with one line. You can write as much or as little as you like.
          </p>
        </div>
      ) : null}

      {!authRequired && entries.length > 0 ? (
        <ul className="space-y-4">
          {entries.map((entry) => (
            <li key={entry.id}>
              <JournalEntryCard
                entry={entry}
                isExpanded={expandedId === entry.id}
                onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                onEdit={() => openEditor(entry)}
                onDelete={() => setPendingDeleteId(entry.id)}
              />
            </li>
          ))}
        </ul>
      ) : null}

      <AlertDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null)
        }}
      >
        <AlertDialogContent className="border-border bg-surface text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl">Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This can&apos;t be undone. The entry and its words will be removed from your journal.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11 border-border bg-transparent text-foreground hover:bg-muted">
              Keep it
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="min-h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Yes, delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
