import { privateJson } from "@/lib/private-response"
import { createClient } from "@/lib/supabase/server"

// Sharing remains available without tracking. Historic codes can only be read
// by the matching authenticated account; no caller-supplied owner IDs are used.
export async function GET() {
  try {
    const supabase = await createClient()
    if (!supabase) return privateJson({ error: "Database not configured" }, { status: 503 })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return privateJson({ error: "Please sign in" }, { status: 401 })

    const { data, error } = await supabase
      .from("referrals")
      .select("referral_code, referred_count, created_at")
      .eq("referrer_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    return privateJson({ success: true, referral: data || null })
  } catch {
    console.error("Referral lookup failed")
    return privateJson({ error: "Could not load referral information" }, { status: 500 })
  }
}

export async function POST() {
  return privateJson({ error: "Referral code creation is paused. Share the public website instead." }, { status: 410 })
}
