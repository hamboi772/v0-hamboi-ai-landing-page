"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { Mail } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { RECOVERY_CALLBACK, isOfficialOrigin } from "@/lib/password-recovery"

const CONFIRMATION = "If there’s an account with that email, you'll receive a reset link. Open it in the same browser where you requested it. Check your spam folder, and wait a little before trying again."

export default function ForgotPasswordPage() {
  const [official, setOfficial] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => { setOfficial(isOfficialOrigin(window.location.href)) }, [])

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !isOfficialOrigin(window.location.href)) return
    const email = String(new FormData(event.currentTarget).get("email") || "").trim()
    if (!email || email.length > 254) {
      setError("Enter a valid email address.")
      return
    }
    setBusy(true)
    setError("")
    setMessage("")
    try {
      const supabase = createClient()
      if (!supabase) {
        setError("Password recovery is temporarily unavailable. Try again later.")
        return
      }
      // A generic acknowledgment prevents revealing whether an account exists.
      // Supabase handles delivery, expiry and its configured rate limits.
      await supabase.auth.resetPasswordForEmail(email, { redirectTo: RECOVERY_CALLBACK })
      setMessage(CONFIRMATION)
    } catch {
      setMessage(CONFIRMATION)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#16132A] to-[#06080F] px-5 py-16 text-[#F5F5F5] flex items-center justify-center">
      <section aria-labelledby="forgot-heading" className="w-full max-w-md rounded-[1.75rem] border border-[#A78BFA]/25 bg-[#17132A] p-6 shadow-2xl sm:p-8">
        <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#A78BFA]/15 text-[#C9B3F7]"><Mail aria-hidden="true" className="size-6" /></div>
        <h1 id="forgot-heading" className="font-serif text-[2rem] font-semibold leading-tight">Forgot your password?</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#D1C8E1]">Enter the email address you used for Hamboi MindCare. We’ll help you reset your password.</p>
        {!official && <p role="status" className="mt-4 rounded-xl border border-[#A78BFA]/25 bg-[#19142D] p-3 text-sm text-[#D1C8E1]">Preview only. Reset emails can be requested on the official website after setup is complete.</p>}
        <form className="mt-6 grid gap-4" onSubmit={requestReset}>
          <label className="grid gap-2 text-sm font-semibold">Email address
            <input name="email" type="email" autoComplete="email" maxLength={254} required className="min-h-11 rounded-xl border border-[#A78BFA]/30 bg-[#100D20] px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-[#5EEAD4]" />
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-300/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-[#5EEAD4]/25 bg-[#5EEAD4]/10 p-3 text-sm leading-relaxed text-[#A7F3E7]">{message}</p>}
          <button type="submit" disabled={!official || busy || Boolean(message)} className="min-h-11 rounded-xl bg-[#5EEAD4] px-4 py-3 font-semibold text-[#102822] disabled:opacity-60">{busy ? "Requesting link…" : "Send reset link"}</button>
        </form>
        {message && <button type="button" onClick={() => setMessage("")} className="mt-3 text-sm font-semibold text-[#DCC9FD] underline">Request another link</button>}
        <Link href="/features" className="mt-5 inline-block text-sm font-semibold text-[#DCC9FD] underline">Back to sign in</Link>
      </section>
    </main>
  )
}
