import { SITE_URL } from "@/lib/site-url"

export const RECOVERY_CALLBACK = SITE_URL + "/auth/recovery"
export const RECOVERY_COOKIE = "hamboi-password-recovery"
export const RECOVERY_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 10 * 60,
}

export function isOfficialOrigin(url: string) {
  try { return new URL(url).origin === SITE_URL } catch { return false }
}

export function passwordError(password: unknown, confirmation: unknown): string | null {
  if (typeof password !== "string" || Array.from(password).length < 8) return "Choose a password with at least 8 characters."
  if (new TextEncoder().encode(password).length > 72) return "Choose a shorter password (maximum 72 bytes)."
  if (password !== confirmation) return "Passwords do not match."
  return null
}

// Bind the temporary recovery marker to the authenticated account and session.
// Never trust a user ID or session supplied by the request body.
export async function confirmedRecoverySession(supabase: any): Promise<string | null> {
  if (!supabase) return null
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) return null
  const { data, error } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (error || !claims || claims.sub !== user.id || typeof claims.session_id !== "string" || !claims.session_id) return null
  return user.id + ":" + claims.session_id
}
