import { ChevronDown, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { findJournalMoodTag, formatLongDate, type JournalEntry } from "@/lib/wellness"

interface JournalEntryCardProps {
  entry: JournalEntry
  isExpanded: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export function JournalEntryCard({ entry, isExpanded, onToggle, onEdit, onDelete }: JournalEntryCardProps) {
  const panelId = `journal-entry-${entry.id}`
  const moodTag = findJournalMoodTag(entry.mood_tag)

  return (
    <article className="rounded-xl border border-border bg-surface">
      <h3>
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? panelId : undefined}
          onClick={onToggle}
          className="flex min-h-11 w-full items-start gap-4 rounded-xl p-5 text-left focus-visible:outline-2 focus-visible:outline-wellness motion-safe:transition-colors"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-serif text-2xl leading-snug text-balance text-foreground">{entry.title}</span>
            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <time dateTime={entry.created_at}>{formatLongDate(entry.created_at)}</time>
              {moodTag ? (
                <span className="rounded-full border border-wellness-violet/30 bg-wellness-violet/10 px-2 py-0.5 font-medium text-wellness-violet">
                  {moodTag.emoji} {moodTag.label}
                </span>
              ) : null}
            </span>
            {!isExpanded ? (
              <span className="mt-3 line-clamp-2 block text-sm leading-relaxed text-muted-foreground">
                {entry.content}
              </span>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "mt-1 size-5 shrink-0 text-muted-foreground motion-safe:transition-transform",
              isExpanded && "rotate-180",
            )}
          />
        </button>
      </h3>

      {isExpanded ? (
        <div id={panelId} className="space-y-6 px-5 pb-5">
          <p className="whitespace-pre-wrap text-base leading-relaxed text-foreground/90">{entry.content}</p>
          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onEdit}
              className="min-h-11 border-wellness/40 text-wellness hover:bg-wellness/10 hover:text-wellness"
            >
              <Pencil aria-hidden="true" />
              Edit
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onDelete}
              className="min-h-11 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      ) : null}
    </article>
  )
}
