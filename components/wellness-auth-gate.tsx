"use client"

import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"

type AuthUser = { id: string; email?: string }

const GuestChatContext = createContext(false)
export const useGuestChat = () => useContext(GuestChatContext)

export function WellnessAuthGate({ children, allowGuest = false }: { children: ReactNode; allowGuest?: boolean }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [guest, setGuest] = useState(false)
  const [checking, setChecking] = useState(true)
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const supabase = createClient()
    if (!supabase) {
      setError("Supabase isn’t configured yet. Add the project URL and publishable or anon key in Vercel environment variables.")
      setChecking(false)
      return
    }

    let active = true
    let authStateChanged = false
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authStateChanged = true
      setUser(session?.user ?? null)
    })

    async function checkUser() {
      try {
        const { data, error: authError } = await supabase.auth.getUser()
        if (!active) return
        if (!authStateChanged) setUser(data.user)
        if (authError) setError("Could not verify your sign-in. Please refresh and try again.")
      } catch {
        if (active) setError("Could not verify your sign-in. Please refresh and try again.")
      } finally {
        if (active) setChecking(false)
      }
    }

    void checkUser()
    return () => {
      active = false
      subscription.unsubscribe()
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
    const supabase = createClient()
    if (supabase) await supabase.auth.signOut()
    setUser(null)
  }

  if (checking) return <p style={styles.notice}>Checking your sign-in…</p>

  if (!user && !guest) {
    return (
      <section style={styles.card}>
        <h2 style={styles.title}>{isCreatingAccount ? "Create your account" : "Sign in to your private space"}</h2>
        <p style={styles.description}>Your mood check-ins and journal entries are private to your account.</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Email<input name="email" type="email" autoComplete="email" required style={styles.input} /></label>
          <label style={styles.label}>Password<input name="password" type="password" autoComplete={isCreatingAccount ? "new-password" : "current-password"} minLength={6} required style={styles.input} /></label>
          {error && <p role="alert" style={styles.error}>{error}</p>}
          {message && <p role="status" style={styles.message}>{message}</p>}
          <button type="submit" disabled={busy} style={styles.button}>{busy ? "Please wait…" : isCreatingAccount ? "Create account" : "Sign in"}</button>
        </form>
        <button type="button" onClick={() => { setIsCreatingAccount(!isCreatingAccount); setError(""); setMessage("") }} style={styles.link}>
          {isCreatingAccount ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
        {allowGuest && <button type="button" onClick={() => setGuest(true)} style={{ ...styles.link, display: "block", width: "100%", minHeight: 44, marginTop: 14, border: "1px solid rgba(12,242,200,0.3)", borderRadius: 12 }}>{"Continue as guest"}</button>}
      </section>
    )
  }

  if (guest) return <GuestChatContext.Provider value>{children}</GuestChatContext.Provider>

  return (
    <GuestChatContext.Provider value={false}>
    <>
      <div style={styles.signedIn}>
        <span>Signed in{user.email ? ` as ${user.email}` : ""}. Your entries are private.</span>
        <button type="button" onClick={handleSignOut} style={styles.signOut}>Sign out</button>
      </div>
      {children}
    </>
    </GuestChatContext.Provider>
  )
}

const styles: Record<string, React.CSSProperties> = {
  card: { maxWidth: 460, margin: "0 auto", padding: 24, background: "#0D1120", border: "1px solid rgba(255,255,255,0.12)", color: "#F5F5F5" },
  title: { fontSize: 26, margin: "0 0 8px", fontFamily: "'Cormorant Garamond', serif" },
  description: { color: "#A5A5A5", fontSize: 14, lineHeight: 1.6, marginBottom: 20 },
  form: { display: "grid", gap: 14 },
  label: { display: "grid", gap: 7, color: "#D0D0D0", fontSize: 13 },
  input: { width: "100%", boxSizing: "border-box", background: "#06080F", color: "#F5F5F5", border: "1px solid rgba(255,255,255,0.18)", padding: "12px 14px", fontSize: 15 },
  button: { background: "#0CF2C8", color: "#06080F", border: 0, padding: "13px 16px", fontWeight: 700, cursor: "pointer" },
  link: { marginTop: 16, border: 0, background: "transparent", color: "#0CF2C8", cursor: "pointer", padding: 0 },
  error: { color: "#FCA5A5", fontSize: 13, margin: 0 },
  message: { color: "#86EFAC", fontSize: 13, margin: 0 },
  notice: { color: "#A5A5A5", padding: 16 },
  signedIn: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginBottom: 24, color: "#A5A5A5", fontSize: 13 },
  signOut: { background: "transparent", color: "#0CF2C8", border: "1px solid rgba(12,242,200,0.3)", padding: "8px 12px", cursor: "pointer" },
}
