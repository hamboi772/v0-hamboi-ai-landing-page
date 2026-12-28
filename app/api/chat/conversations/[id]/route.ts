import { type NextRequest } from "next/server"
import { privateJson } from "@/lib/private-response"
import { createClient } from "@/lib/supabase/server"

type Context = { params: Promise<{ id: string }> }

async function getOwnedConversation(id: string) {
  const supabase = await createClient()
  if (!supabase) return { supabase: null, user: null, conversation: null, error: null }
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return { supabase, user: null, conversation: null, error: null }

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
  if (!supabase) return privateJson({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return privateJson({ error: "Please sign in to view this chat" }, { status: 401 })
  if (error) {
    console.error("Chat load error:")
    return privateJson({ error: "Could not load this chat" }, { status: 500 })
  }
  if (!conversation) return privateJson({ error: "Chat not found" }, { status: 404 })
  return privateJson({ conversation })
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const { id } = await params
  const { supabase, user, conversation, error: ownershipError } = await getOwnedConversation(id)
  if (!supabase) return privateJson({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return privateJson({ error: "Please sign in to rename this chat" }, { status: 401 })
  if (ownershipError) return privateJson({ error: "Could not verify chat ownership" }, { status: 500 })
  if (!conversation) return privateJson({ error: "Chat not found" }, { status: 404 })

  const body = await request.json()
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 80) : ""
  if (!title) return privateJson({ error: "Enter a conversation title" }, { status: 400 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, title, created_at, updated_at")
    .maybeSingle()
  if (error) {
    console.error("Chat rename error:")
    return privateJson({ error: "Could not rename this chat" }, { status: 500 })
  }
  if (!data) return privateJson({ error: "Chat not found" }, { status: 404 })
  return privateJson({ conversation: data })
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { id } = await params
  const { supabase, user, conversation, error: ownershipError } = await getOwnedConversation(id)
  if (!supabase) return privateJson({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return privateJson({ error: "Please sign in to delete this chat" }, { status: 401 })
  if (ownershipError) return privateJson({ error: "Could not verify chat ownership" }, { status: 500 })
  if (!conversation) return privateJson({ error: "Chat not found" }, { status: 404 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle()
  if (error) {
    console.error("Chat delete error:")
    return privateJson({ error: "Could not delete this chat" }, { status: 500 })
  }
  if (!data) return privateJson({ error: "Chat not found" }, { status: 404 })
  return privateJson({ success: true })
}
