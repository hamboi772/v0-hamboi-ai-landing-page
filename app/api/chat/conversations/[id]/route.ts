import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

type Context = { params: Promise<{ id: string }> }

async function getOwnedConversation(id: string) {
  const supabase = await createClient()
  if (!supabase) return { supabase: null, user: null, conversation: null, error: null }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, conversation: null, error: null }

  const result = await supabase
    .from("chat_conversations")
    .select("id, title, messages, created_at, updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle()
  return { supabase, user, conversation: result.data, error: result.error }
}

export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params
  const { supabase, user, conversation, error } = await getOwnedConversation(id)
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return NextResponse.json({ error: "Please sign in to view this chat" }, { status: 401 })
  if (error) {
    console.error("Chat load error:", error)
    return NextResponse.json({ error: "Could not load this chat" }, { status: 500 })
  }
  if (!conversation) return NextResponse.json({ error: "Chat not found" }, { status: 404 })
  return NextResponse.json({ conversation })
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const { id } = await params
  const { supabase, user } = await getOwnedConversation(id)
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return NextResponse.json({ error: "Please sign in to rename this chat" }, { status: 401 })

  const body = await request.json()
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 80) : ""
  if (!title) return NextResponse.json({ error: "Enter a conversation title" }, { status: 400 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, title, created_at, updated_at")
    .single()
  if (error) {
    console.error("Chat rename error:", error)
    return NextResponse.json({ error: "Could not rename this chat" }, { status: 500 })
  }
  return NextResponse.json({ conversation: data })
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { id } = await params
  const { supabase, user } = await getOwnedConversation(id)
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return NextResponse.json({ error: "Please sign in to delete this chat" }, { status: 401 })

  const { error } = await supabase
    .from("chat_conversations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
  if (error) {
    console.error("Chat delete error:", error)
    return NextResponse.json({ error: "Could not delete this chat" }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}
