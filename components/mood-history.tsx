"use client"

import { useMemo, useState } from "react"
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { cn } from "@/lib/utils"
import { formatShortDate, getMood, type MoodEntry } from "@/lib/wellness"

const DAY_MS = 24 * 60 * 60 * 1000

const TIME_RANGES = [
  { id: "7", label: "7 days", days: 7 },
  { id: "30", label: "30 days", days: 30 },
  { id: "all", label: "All time", days: null },
] as const

type TimeRange = (typeof TIME_RANGES)[number]

interface MoodHistoryProps {
  moods: MoodEntry[]
  isLoading: boolean
}

function entriesWithinRange(entries: MoodEntry[], days: number | null, now: number) {
  if (days === null) return entries
  const cutoff = now - days * DAY_MS
  return entries.filter((entry) => new Date(entry.created_at).getTime() >= cutoff)
}

function mostCommonMood(entries: MoodEntry[]) {
  const counts = new Map<number, number>()
  for (const entry of entries) {
    counts.set(entry.mood_value, (counts.get(entry.mood_value) ?? 0) + 1)
  }
  const [topValue] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? []
  return topValue === undefined ? undefined : getMood(topValue)
}

export function MoodHistory({ moods, isLoading }: MoodHistoryProps) {
  const [range, setRange] = useState<TimeRange>(TIME_RANGES[1])
  const [now] = useState(() => Date.now())

  const chronological = useMemo(
    () =>
      entriesWithinRange(moods, range.days, now).sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      ),
    [moods, range.days, now],
  )

  const recentFirst = useMemo(() => chronological.slice().reverse().slice(0, 5), [chronological])
  const chartData = useMemo(
    () => chronological.map((entry) => ({ label: formatShortDate(entry.created_at), mood: entry.mood_value })),
    [chronological],
  )

  const average =
    chronological.length > 0
      ? chronological.reduce((sum, entry) => sum + entry.mood_value, 0) / chronological.length
      : null
  const commonMood = mostCommonMood(chronological)

  return (
    <section aria-labelledby="mood-history-heading" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id="mood-history-heading" className="font-serif text-3xl text-foreground">
            Your mood over time
          </h2>
          {average !== null ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Average <span className="font-semibold text-wellness">{average.toFixed(1)}</span> out of 5 across{" "}
              {chronological.length} {chronological.length === 1 ? "check-in" : "check-ins"}
              {commonMood ? (
                <>
                  , most often <span className="text-foreground">{commonMood.label.toLowerCase()}</span>
                </>
              ) : null}
              .
            </p>
          ) : null}
        </div>

        <div role="group" aria-label="Time range" className="inline-flex rounded-lg border border-border p-1">
          {TIME_RANGES.map((option) => {
            const isActive = option.id === range.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setRange(option)}
                className={cn(
                  "min-h-9 rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-wellness motion-safe:transition-colors",
                  isActive ? "bg-wellness text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {isLoading ? (
        <p role="status" className="text-muted-foreground">
          Loading your check-ins...
        </p>
      ) : null}

      {!isLoading && moods.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center sm:p-8">
          <p className="font-serif text-2xl text-foreground">Your first check-in starts your history</p>
          <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted-foreground">
            Pick a mood above and add a note if you want. Over time this page will show patterns, so you can notice
            what helps.
          </p>
        </div>
      ) : null}

      {!isLoading && moods.length > 0 && chronological.length === 0 ? (
        <p className="text-muted-foreground">
          No check-ins in this time range yet. Choose a wider range to see older ones.
        </p>
      ) : null}

      {chronological.length === 1 ? (
        <p className="text-muted-foreground">Log one more check-in to see a trend line.</p>
      ) : null}

      {chronological.length >= 2 ? (
        <div
          role="img"
          aria-label={`Line chart of ${chronological.length} mood check-ins for the selected time range`}
          className="h-56 w-full text-wellness sm:h-64"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <XAxis
                dataKey="label"
                tick={{ fill: "currentColor", fillOpacity: 0.6, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 2, 3, 4, 5]}
                tickFormatter={(value: number) => getMood(value)?.emoji ?? ""}
                tick={{ fontSize: 16 }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--foreground)",
                  fontSize: 13,
                }}
                formatter={(value) => [getMood(Number(value))?.label ?? String(value), "Mood"]}
              />
              <Line
                type="monotone"
                dataKey="mood"
                stroke="currentColor"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "currentColor", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "currentColor", strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}

      {recentFirst.length > 0 ? (
        <div>
          <h3 className="font-serif text-2xl text-foreground">Recent check-ins</h3>
          <ol className="mt-4 divide-y divide-border">
            {recentFirst.map((entry) => {
              const mood = getMood(entry.mood_value)
              return (
                <li key={entry.id} className="flex items-start gap-4 py-4">
                  <span aria-hidden="true" className="text-2xl">
                    {mood?.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="font-medium text-foreground">{mood?.label}</p>
                      <time dateTime={entry.created_at} className="text-xs text-muted-foreground">
                        {formatShortDate(entry.created_at)}
                      </time>
                    </div>
                    {entry.note ? (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{entry.note}</p>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      ) : null}
    </section>
  )
}
