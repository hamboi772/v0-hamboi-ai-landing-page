import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { privateJson } from "@/lib/private-response"
import { SITE_URL } from "@/lib/site-url"
import { RECOVERY_COOKIE, RECOVERY_COOKIE_OPTIONS, confirmedRecoverySession, isOfficialOrigin } from "@/lib/password-recovery"

export const dynamic = "force-dynamic"

function recoveryRedirect(failed: boolean) {
  const response = NextResponse.redirect(SITE_URL + "/auth/reset-password" + (failed ? "?status=invalid" : ""), 303)
  response.headers.set("Cache-Control", "private, no-store")
  response.headers.set("Referrer-Policy", "no-referrer")
  return response
}

export async function GET(request: Request) {
  if (!isOfficialOrigin(request.url)) return privateJson({ error: "Use the official MindCare website for password recovery." }, { status: 403 })
  const jar = await cookies()
  // A new recovery attempt invalidates any old marker. No token in redirects.
  jar.set(RECOVERY_COOKIE, "", { ...RECOVERY_COOKIE_OPTIONS, maxAge: 0 })
  const params = new URL(request.url).searchParams
  const code = params.get("code")
  const hash = params.get("token_hash")
  if ((!code && !hash) || (code && hash) || params.has("error") || params.has("error_code")) return recoveryRedirect(true)
  try {
    const supabase = await createClient()
    if (!supabase) return recoveryRedirect(true)
    if (hash) {
      // The optional recovery-specific mail template permits another device.
      // Hard-code the type: no arbitrary OTP type or redirect parameter.
      const { data, error } = await supabase.auth.verifyOtp({ token_hash: hash, type: "recovery" })
      if (error || !data.session || !data.user) return recoveryRedirect(true)
    } else if (code) {
      // The stock PKCE recovery link works in the requesting browser.
      // Supabase Auth 2.89 stores PASSWORD_RECOVERY in the code verifier.
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      if (error || !data.session || !data.user) return recoveryRedirect(true)
      const kind = (data as { redirectType?: string }).redirectType
      if (kind !== "PASSWORD_RECOVERY") {
        await supabase.auth.signOut({ scope: "local" }).catch(() => {})
        return recoveryRedirect(true)
      }
    }
    const verifiedSession = await confirmedRecoverySession(supabase)
    if (!verifiedSession) return recoveryRedirect(true)
    jar.set(RECOVERY_COOKIE, verifiedSession, RECOVERY_COOKIE_OPTIONS)
    return recoveryRedirect(false)
  } catch {
    // Never log recovery codes, token hashes or identity details.
    return recoveryRedirect(true)
  }
}
