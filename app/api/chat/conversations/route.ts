import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

async function getSignedInClient() {
  const supabase = await createClient()
  if (!supabase) return { supabase: null, user: null }
  const { data: { user } } = await supabase.auth.getUser()
  return { supabase, user }
}

export async function GET() {
  const { supabase, user } = await getSignedInClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return NextResponse.json({ error: "Please sign in to view saved chats" }, { status: 401 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .select("id, title, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  if (error) {
    console.error("Chat list error:", error)
    return NextResponse.json({ error: "Could not load saved chats" }, { status: 500 })
  }
  return NextResponse.json({ conversations: data || [] })
}

export async function POST() {
  const { supabase, user } = await getSignedInClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return NextResponse.json({ error: "Please sign in to start a chat" }, { status: 401 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .insert({ user_id: user.id, title: "New conversation", messages: [] })
    .select("id, title, created_at, updated_at, messages")
    .single()

  if (error) {
    console.error("Chat create error:", error)
    return NextResponse.json({ error: "Could not start a new chat" }, { status: 500 })
  }
  return NextResponse.json({ conversation: data }, { status: 201 })
}
