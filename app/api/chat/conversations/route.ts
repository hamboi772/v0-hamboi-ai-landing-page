import { privateJson } from "@/lib/private-response"
import { createClient } from "@/lib/supabase/server"

async function getSignedInClient() {
  const supabase = await createClient()
  if (!supabase) return { supabase: null, user: null }
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  return { supabase, user: authError ? null : user }
}

export async function GET() {
  const { supabase, user } = await getSignedInClient()
  if (!supabase) return privateJson({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return privateJson({ error: "Please sign in to view saved chats" }, { status: 401 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .select("id, title, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  if (error) {
    console.error("Chat list error:")
    return privateJson({ error: "Could not load saved chats" }, { status: 500 })
  }
  return privateJson({ conversations: data || [] })
}

export async function POST() {
  const { supabase, user } = await getSignedInClient()
  if (!supabase) return privateJson({ error: "Supabase is not configured" }, { status: 503 })
  if (!user) return privateJson({ error: "Please sign in to start a chat" }, { status: 401 })

  const { data, error } = await supabase
    .from("chat_conversations")
    .insert({ user_id: user.id, title: "New conversation", messages: [] })
    .select("id, title, created_at, updated_at, messages")
    .single()

  if (error) {
    console.error("Chat create error:")
    return privateJson({ error: "Could not start a new chat" }, { status: 500 })
  }
  return privateJson({ conversation: data }, { status: 201 })
}
