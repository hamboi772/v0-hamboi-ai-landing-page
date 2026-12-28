import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { privateJson } from "@/lib/private-response"
import { SITE_URL } from "@/lib/site-url"
import { RECOVERY_COOKIE, RECOVERY_COOKIE_OPTIONS, confirmedRecoverySession, isOfficialOrigin, passwordError } from "@/lib/password-recovery"

export const dynamic = "force-dynamic"

async function recoveryClient() {
  const jar = await cookies()
  const marker = jar.get(RECOVERY_COOKIE)?.value
  if (!marker) return null
  const supabase = await createClient()
  if (!supabase) return null
  const verifiedSession = await confirmedRecoverySession(supabase)
  if (!verifiedSession || marker !== verifiedSession) return null
  return { supabase, jar, verifiedSession }
}

export async function GET(request: Request) {
  if (!isOfficialOrigin(request.url)) return privateJson({ ready: false }, { status: 403 })
  try {
    return privateJson({ ready: Boolean(await recoveryClient()) })
  } catch {
    return privateJson({ ready: false })
  }
}

export async function POST(request: Request) {
  if (!isOfficialOrigin(request.url) || request.headers.get("origin") !== SITE_URL ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return privateJson({ error: "Invalid password reset request." }, { status: 403 })
  }
  try {
    const context = await recoveryClient()
    if (!context) return privateJson({ error: "Request a new password reset link." }, { status: 401 })
    const body = await request.json()
    const error = passwordError(body?.password, body?.confirmation)
    if (error) return privateJson({ error }, { status: 400 })
    // Revalidate the exact verified recovery session before changing any password.
    if (await confirmedRecoverySession(context.supabase) !== context.verifiedSession) {
      return privateJson({ error: "Request a new password reset link." }, { status: 401 })
    }
    const { error: updateError } = await context.supabase.auth.updateUser({ password: body.password })
    if (updateError) return privateJson({ error: "Could not update the password. Choose a stronger password or request a new link." }, { status: 400 })

    context.jar.set(RECOVERY_COOKIE, "", { ...RECOVERY_COOKIE_OPTIONS, maxAge: 0 })
    let signedOut = false
    try {
      const { error: signOutError } = await context.supabase.auth.signOut({ scope: "global" })
      signedOut = !signOutError
    } catch {}
    return privateJson({ success: true, signedOut })
  } catch {
    return privateJson({ error: "Could not reset the password. Request a fresh link and try again." }, { status: 500 })
  }
}
