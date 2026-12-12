export interface MoodOption {
  value: number
  emoji: string
  label: string
  message: string
}

export const MOODS: MoodOption[] = [
  { value: 5, emoji: "🤩", label: "Amazing", message: "You're glowing today. That energy is worth noticing." },
  { value: 4, emoji: "😊", label: "Good", message: "Good is enough. More than enough, actually." },
  { value: 3, emoji: "😐", label: "Okay", message: "Okay days still count. You showed up." },
  { value: 2, emoji: "😔", label: "Low", message: "Feeling low is valid. Logging it took something." },
  { value: 1, emoji: "😭", label: "Awful", message: "It's really hard right now. You're not alone in this." },
]

export const JOURNAL_MOOD_TAGS = [
  { emoji: "🤩", label: "Amazing" },
  { emoji: "😊", label: "Good" },
  { emoji: "😐", label: "Okay" },
  { emoji: "😔", label: "Low" },
  { emoji: "😭", label: "Awful" },
  { emoji: "😤", label: "Frustrated" },
  { emoji: "😌", label: "Calm" },
  { emoji: "🙏", label: "Grateful" },
]

export const JOURNAL_PROMPTS = [
  "What's one small thing that went okay today?",
  "What are you carrying right now that you wish you could put down?",
  "Who made you feel seen recently?",
  "What would you tell a friend going through what you're going through?",
  "What does a good day look like for you?",
  "What's something you're proud of that nobody noticed?",
  "What feeling have you been avoiding lately?",
  "What do you need more of right now?",
]

export interface MoodEntry {
  id: string
  mood_value: number
  note: string | null
  created_at: string
}

export interface JournalEntry {
  id: string
  title: string
  content: string
  mood_tag: string | null
  created_at: string
  updated_at: string
}

export function getMood(value: number): MoodOption | undefined {
  return MOODS.find((mood) => mood.value === value)
}

export function findJournalMoodTag(tag: string | null) {
  if (!tag) return undefined
  return JOURNAL_MOOD_TAGS.find((option) => option.label.toLowerCase() === tag.toLowerCase())
}

export function formatShortDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function formatLongDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" })
}

export class AuthRequiredError extends Error {
  constructor() {
    super("Sign in required")
    this.name = "AuthRequiredError"
  }
}

export async function fetchWellnessJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" })
  if (response.status === 401) throw new AuthRequiredError()
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  return response.json() as Promise<T>
}
