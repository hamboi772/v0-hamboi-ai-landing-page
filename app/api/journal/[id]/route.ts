import { type NextRequest } from "next/server"
import { privateJson } from "@/lib/private-response"
import { createClient } from "@/lib/supabase/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return privateJson({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return privateJson({ error: "Please sign in to edit entries" }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const title = typeof body.title === "string" ? body.title.trim() : ""
    const content = typeof body.content === "string" ? body.content.trim() : ""
    if (!title || !content) return privateJson({ error: "Title and entry text are required" }, { status: 400 })

    const { data, error } = await supabase
      .from("journal_entries")
      .update({ title, content, mood_tag: typeof body.mood_tag === "string" ? body.mood_tag || null : null, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .maybeSingle()

    if (error) throw error
    if (!data) return privateJson({ error: "Entry not found" }, { status: 404 })
    return privateJson({ success: true, entry: data })
  } catch (error) {
    console.error("Journal update error:")
    return privateJson({ error: "Failed to update entry" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      return privateJson({ error: "Supabase is not configured" }, { status: 503 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return privateJson({ error: "Please sign in to delete entries" }, { status: 401 })

    const { id } = await params
    const { data, error } = await supabase.from("journal_entries").delete().eq("id", id).eq("user_id", user.id).select("id").maybeSingle()
    if (error) throw error
    if (!data) return privateJson({ error: "Entry not found" }, { status: 404 })
    return privateJson({ success: true })
  } catch (error) {
    console.error("Journal delete error:")
    return privateJson({ error: "Failed to delete entry" }, { status: 500 })
  }
}
