import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Please sign in to save an entry" }, { status: 401 })

    const body = await request.json()
    const title = typeof body.title === "string" ? body.title.trim() : ""
    const content = typeof body.content === "string" ? body.content.trim() : ""
    if (!title || !content) return NextResponse.json({ error: "Title and entry text are required" }, { status: 400 })

    const { data, error } = await supabase
      .from("journal_entries")
      .insert({ user_id: user.id, title, content, mood_tag: typeof body.mood_tag === "string" ? body.mood_tag || null : null })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, entry: data })
  } catch (error) {
    console.error("Journal save error:", error)
    return NextResponse.json({ error: "Failed to save entry" }, { status: 500 })
  }
}

export async function GET() {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Please sign in to view your entries" }, { status: 401 })

    const { data, error } = await supabase
      .from("journal_entries")
      .select("id, title, content, mood_tag, created_at, updated_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error
    return NextResponse.json({ success: true, entries: data || [] })
  } catch (error) {
    console.error("Journal fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 })
  }
}
