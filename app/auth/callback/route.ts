import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")
  const requestedNext = searchParams.get("next") ?? "/"
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") ? requestedNext : "/"

  if (!code) return NextResponse.redirect(new URL("/?auth=confirmation-error", origin))

  const supabase = await createClient()
  if (!supabase) return NextResponse.redirect(new URL("/?auth=confirmation-error", origin))
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) return NextResponse.redirect(new URL("/?auth=confirmation-error", origin))
  return NextResponse.redirect(new URL(next, origin))
}
