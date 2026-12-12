"use client"

import useSWR from "swr"
import { MoodCheckIn } from "@/components/mood-check-in"
import { MoodHistory } from "@/components/mood-history"
import { AuthRequiredError, fetchWellnessJson, type MoodEntry } from "@/lib/wellness"

interface MoodResponse {
  success: boolean
  moods: MoodEntry[]
}

export function MoodTrackerDashboard() {
  const { data, error, isLoading, mutate } = useSWR<MoodResponse>(
    "/api/moods",
    (url: string) => fetchWellnessJson<MoodResponse>(url),
    { shouldRetryOnError: false },
  )

  const authRequired = error instanceof AuthRequiredError
  const loadFailed = Boolean(error) && !authRequired

  return (
    <div className="space-y-12 font-sans text-foreground">
      {authRequired ? (
        <p role="status" className="rounded-lg border border-border bg-surface px-4 py-3 text-muted-foreground">
          Sign in through Hamboi chat to view or save your mood history.
        </p>
      ) : null}

      {loadFailed ? (
        <p role="alert" className="rounded-lg border border-border bg-surface px-4 py-3 text-muted-foreground">
          We couldn&apos;t load your mood history. Refresh the page to try again.
        </p>
      ) : null}

      <MoodCheckIn disabled={authRequired} onSaved={() => void mutate()} />

      {!authRequired ? <MoodHistory moods={data?.moods ?? []} isLoading={isLoading} /> : null}
    </div>
  )
}
