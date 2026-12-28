import { type NextRequest } from "next/server"
import { privateJson } from "@/lib/private-response"
import { createClient } from "@/lib/supabase/server"

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const accepted = { success: true, message: "Thanks! If this address can receive updates, we’ll be in touch." }

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = typeof body?.email === "string" ? body.email.toLowerCase().trim() : ""
    if (!email || email.length > 254 || !emailRegex.test(email)) {
      return privateJson({ error: "Please provide a valid email address" }, { status: 400 })
    }
    const supabase = await createClient()
    if (!supabase) return privateJson({ error: "Waitlist unavailable" }, { status: 503 })
    const { error: dbError } = await supabase.from("waitlist").insert({ email, source: "landing_page" })
    // Avoid disclosing whether someone's address was already on the list.
    if (dbError && dbError.code !== "23505") throw dbError
    return privateJson(accepted)
  } catch {
    console.error("Waitlist request failed")
    return privateJson({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
