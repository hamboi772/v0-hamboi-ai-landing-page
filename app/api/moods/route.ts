import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Please sign in to save a mood" }, { status: 401 })

    const body = await request.json()
    const moodValue = Number(body.mood_value)
    if (!Number.isInteger(moodValue) || moodValue < 1 || moodValue > 5) {
      return NextResponse.json({ error: "Choose a valid mood" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("moods")
      .insert({ user_id: user.id, mood_value: moodValue, note: typeof body.note === "string" ? body.note.trim() || null : null })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, mood: data })
  } catch (error) {
    console.error("Mood save error:", error)
    return NextResponse.json({ error: "Failed to save mood" }, { status: 500 })
  }
}

export async function GET(_request: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Please sign in to view your moods" }, { status: 401 })

    const { data, error } = await supabase
      .from("moods")
      .select("id, mood_value, note, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })

    if (error) throw error
    return NextResponse.json({ success: true, moods: data || [] })
  } catch (error) {
    console.error("Mood history error:", error)
    return NextResponse.json({ error: "Failed to fetch moods" }, { status: 500 })
  }
}
