"use client"

import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import type { AuthChangeEvent, Session } from "@supabase/supabase-js"
import { Leaf, MessageCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

type AuthUser = { id: string; email?: string }

const GuestChatContext = createContext(false)
export const useGuestChat = () => useContext(GuestChatContext)

export function WellnessAuthGate({ children, allowGuest = false }: { children: ReactNode; allowGuest?: boolean }) {
  const headingId = useId()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [guest, setGuest] = useState(false)
  const [checking, setChecking] = useState(true)
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const signingOut = useRef(false)

  useEffect(() => {
    const supabase = createClient()
    if (!supabase) {
      setError("Supabase isn’t configured yet. Add the project URL and publishable or anon key in Vercel environment variables.")
      setChecking(false)
      return
    }

    let active = true
    let generation = 0
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
      if (!active || signingOut.current || event === "INITIAL_SESSION") return
      generation += 1
      setUser(session?.user ?? null)
      if (event === "SIGNED_OUT" || session?.user) setGuest(false)
      setChecking(false)
    })

    async function checkUser() {
      const requestGeneration = ++generation
      setChecking(true)
      try {
        const { data, error: authError } = await supabase.auth.getUser()
        if (!active || generation !== requestGeneration) return
        setUser(authError ? null : data.user)
        if (data.user) setGuest(false)
        if (authError && authError.name !== "AuthSessionMissingError") setError("Could not verify your sign-in. Please refresh and try again.")
      } catch {
        if (active && generation === requestGeneration) {
          setUser(null)
          setError("Could not verify your sign-in. Please refresh and try again.")
        }
      } finally {
        if (active && generation === requestGeneration) setChecking(false)
      }
    }

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setUser(null)
        setGuest(false)
        void checkUser()
      }
    }
    window.addEventListener("pageshow", onPageShow)
    void checkUser()
    return () => {
      active = false
      subscription.unsubscribe()
      window.removeEventListener("pageshow", onPageShow)
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setBusy(true)
    setError("")
    setMessage("")

    try {
      const form = new FormData(formElement)
      const email = String(form.get("email") || "").trim()
      const password = String(form.get("password") || "")
      const supabase = createClient()

      if (!supabase) {
        setError("Supabase isn’t configured. Please check the Vercel environment variables.")
        return
      }

      const result = isCreatingAccount
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password })

      if (result.error) {
        setError(result.error.message)
      } else if (isCreatingAccount && !result.data.session) {
        setMessage("Account created. Check your email to confirm it, then sign in here.")
        setIsCreatingAccount(false)
        formElement.reset()
      } else if (result.data.user) {
        setUser(result.data.user)
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Sign-in request failed. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    // Unmount account-specific panels before requesting sign-out.
    signingOut.current = true
    setChecking(true)
    setUser(null)
    setGuest(false)
    setError("")
    try {
      for (const key of ["hamboi_user_id", "hamboi_tracked_referrals", "hamboi_last_checkin", "hamboi_username", "userId"]) {
        try { localStorage.removeItem(key) } catch {}
      }
      const supabase = createClient()
      if (!supabase) throw new Error("Sign-out unavailable")
      const { error: signOutError } = await supabase.auth.signOut({ scope: "local" })
      if (signOutError) throw signOutError
    } catch {
      setError("Could not confirm sign-out. This screen has been cleared. Refresh and sign out again before leaving a shared device.")
    } finally {
      setUser(null)
      setGuest(false)
      signingOut.current = false
      setChecking(false)
    }
  }

  if (checking) return (
    <p role="status" className="mx-auto max-w-md rounded-[1rem] border border-[#A78BFA]/20 bg-[#1A1630] px-5 py-4 text-sm text-[#D9D1E9]">
      Checking your sign-in…
    </p>
  )

  if (!user && !guest) {
    return (
      <section
        aria-labelledby={headingId}
        className="mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] border border-[#A78BFA]/25 bg-[#17132A] shadow-2xl shadow-black/35"
      >
        <div className="h-1 bg-gradient-to-r from-[#A78BFA] via-[#A78BFA]/50 to-[#5EEAD4]" aria-hidden="true" />
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <div className="mb-5 flex items-center gap-3 text-sm font-semibold text-[#DDD0FA]">
            <span className="grid size-10 place-items-center rounded-[1rem] bg-[#A78BFA]/15 text-[#C9B3F7]">
              {allowGuest ? <MessageCircle className="size-5" aria-hidden="true" /> : <Leaf className="size-5" aria-hidden="true" />}
            </span>
            {allowGuest ? "Hamboi Chat" : "Hamboi Wellness"}
          </div>
          <h2 id={headingId} className="font-serif text-[2rem] leading-[1.06] text-[#FBF8FF]">
            {isCreatingAccount ? "Create your account" : "Sign in to your space"}
          </h2>
          <p className="mb-6 mt-3 text-sm leading-relaxed text-[#D1C8E1]">
            {allowGuest ? "Sign in to keep chat history in your account, or continue as a guest." : "Sign in to see your mood check-ins and journal entries."}
          </p>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className={labelStyle}>Email<input name="email" type="email" autoComplete="email" required className={inputStyle} /></label>
            <label className={labelStyle}>Password<input name="password" type="password" autoComplete={isCreatingAccount ? "new-password" : "current-password"} minLength={6} required className={inputStyle} /></label>
            {error && <p role="alert" className="rounded-[0.875rem] border border-red-300/20 bg-red-400/10 px-3 py-2 text-sm text-red-200">{error}</p>}
            {message && <p role="status" className="rounded-[0.875rem] border border-[#5EEAD4]/25 bg-[#5EEAD4]/10 px-3 py-2 text-sm text-[#A7F3E7]">{message}</p>}
            <button type="submit" disabled={busy} className="min-h-11 rounded-[0.875rem] bg-[#5EEAD4] px-4 py-2.5 font-semibold text-[#102822] transition hover:bg-[#99F6E4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] disabled:cursor-not-allowed disabled:opacity-65">
              {busy ? "Please wait…" : isCreatingAccount ? "Create account" : "Sign in"}
            </button>
          </form>
          {!isCreatingAccount && (
            <a href="/auth/forgot-password" className={linkStyle + " inline-flex items-center"}>Forgot password?</a>
          )}
          <button type="button" onClick={() => { setIsCreatingAccount(!isCreatingAccount); setError(""); setMessage("") }} className={linkStyle}>
            {isCreatingAccount ? "Already have an account? Sign in" : "New here? Create an account"}
          </button>
          {allowGuest && (
            <button type="button" onClick={() => setGuest(true)} className={linkStyle + " mt-1 w-full border border-[#A78BFA]/30 px-3"}>
              Continue as guest
            </button>
          )}
        </div>
      </section>
    )
  }

  if (guest) return <GuestChatContext.Provider key="guest" value>{children}</GuestChatContext.Provider>

  return (
    <GuestChatContext.Provider key={user?.id ?? "signed-out"} value={false}>
    <>
      <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-[1rem] border border-[#A78BFA]/20 bg-[#19142D]/95 px-3 py-2 text-sm text-[#D1C8E1] sm:px-4">
        <span className="min-w-0 break-words">Signed in{user?.email ? ` as ${user.email}` : ""}.</span>
        <button type="button" onClick={handleSignOut} className="min-h-10 shrink-0 rounded-[0.875rem] border border-[#A78BFA]/30 px-3 font-medium text-[#E4D6FD] hover:bg-[#A78BFA]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]">Sign out</button>
      </div>
      {children}
    </>
    </GuestChatContext.Provider>
  )
}

const labelStyle = "grid gap-2 text-sm font-medium text-[#E9E1F2]"
const inputStyle = "min-h-11 w-full rounded-[0.875rem] border border-[#A78BFA]/30 bg-[#100D20] px-3 py-2 text-base text-[#FBF8FF] outline-none focus:border-[#5EEAD4] focus:ring-2 focus:ring-[#5EEAD4]/30"
const linkStyle = "mt-2 min-h-11 rounded-[0.875rem] text-sm font-semibold text-[#DCC9FD] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
