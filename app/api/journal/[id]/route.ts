import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Please sign in to edit entries" }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const title = typeof body.title === "string" ? body.title.trim() : ""
    const content = typeof body.content === "string" ? body.content.trim() : ""
    if (!title || !content) return NextResponse.json({ error: "Title and entry text are required" }, { status: 400 })

    const { data, error } = await supabase
      .from("journal_entries")
      .update({ title, content, mood_tag: typeof body.mood_tag === "string" ? body.mood_tag || null : null, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, entry: data })
  } catch (error) {
    console.error("Journal update error:", error)
    return NextResponse.json({ error: "Failed to update entry" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Please sign in to delete entries" }, { status: 401 })

    const { id } = await params
    const { error } = await supabase.from("journal_entries").delete().eq("id", id).eq("user_id", user.id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Journal delete error:", error)
    return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 })
  }
}
