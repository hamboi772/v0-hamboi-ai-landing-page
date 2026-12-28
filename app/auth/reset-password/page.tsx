"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { LockKeyhole } from "lucide-react"
import { passwordError } from "@/lib/password-recovery"

type State = "checking" | "invalid" | "ready" | "complete"

export default function ResetPasswordPage() {
  const [state, setState] = useState<State>("checking")
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [signedOut, setSignedOut] = useState(false)

  useEffect(() => {
    let active = true
    if (new URLSearchParams(window.location.search).get("status") === "invalid") {
      setState("invalid")
      return
    }
    fetch("/api/auth/reset-password", { cache: "no-store", credentials: "same-origin" })
      .then(async response => response.ok && (await response.json()).ready === true)
      .then(ready => { if (active) setState(ready ? "ready" : "invalid") })
      .catch(() => { if (active) setState("invalid") })
    return () => { active = false }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || state !== "ready") return
    const form = event.currentTarget
    const data = new FormData(form)
    const password = String(data.get("password") || "")
    const confirmation = String(data.get("confirmation") || "")
    const invalid = passwordError(password, confirmation)
    if (invalid) { setError(invalid); return }
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirmation }),
      })
      const result = await response.json()
      if (response.status === 401 || response.status === 403) {
        form.reset()
        setState("invalid")
        return
      }
      if (!response.ok || result.success !== true) {
        setError(typeof result.error === "string" ? result.error : "Could not update your password. Please try again.")
        return
      }
      form.reset()
      setSignedOut(result.signedOut === true)
      setState("complete")
    } catch {
      setError("Could not update your password. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#16132A] to-[#06080F] px-5 py-16 text-[#F5F5F5] flex items-center justify-center">
      <section aria-labelledby="reset-heading" className="w-full max-w-md rounded-[1.75rem] border border-[#A78BFA]/25 bg-[#17132A] p-6 shadow-2xl sm:p-8">
        <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#A78BFA]/15 text-[#C9B3F7]"><LockKeyhole aria-hidden="true" className="size-6" /></div>
        <h1 id="reset-heading" className="font-serif text-[2rem] font-semibold leading-tight">{state === "complete" ? "Password updated" : "Choose a new password"}</h1>
        {state === "checking" && <p role="status" className="mt-4 text-sm text-[#D1C8E1]">Checking your reset link…</p>}
        {state === "invalid" && <p role="alert" className="mt-4 text-sm leading-relaxed text-[#D1C8E1]">This link is missing, expired, already used, or opened in a different browser. Request a new reset link to continue.</p>}
        {state === "ready" && (
          <form className="mt-5 grid gap-4" onSubmit={submit}>
            <p className="text-sm leading-relaxed text-[#D1C8E1]">Choose a unique password with at least 8 characters.</p>
            <label className="grid gap-2 text-sm font-semibold">New password
              <input name="password" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required className="min-h-11 rounded-xl border border-[#A78BFA]/30 bg-[#100D20] px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-[#5EEAD4]" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">Confirm new password
              <input name="confirmation" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required className="min-h-11 rounded-xl border border-[#A78BFA]/30 bg-[#100D20] px-4 py-3 text-base focus-visible:outline-2 focus-visible:outline-[#5EEAD4]" />
            </label>
            <label className="flex items-center gap-2 text-sm text-[#D1C8E1]"><input type="checkbox" checked={show} onChange={event => setShow(event.target.checked)} /> Show passwords</label>
            {error && <p role="alert" className="rounded-xl border border-red-300/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
            <button type="submit" disabled={busy} className="min-h-11 rounded-xl bg-[#5EEAD4] px-4 py-3 font-semibold text-[#102822] disabled:opacity-60">{busy ? "Updating password…" : "Update password"}</button>
          </form>
        )}
        {state === "complete" && <p role="status" className="mt-4 text-sm leading-relaxed text-[#A7F3E7]">{signedOut ? "You can now sign in with your new password." : "Your password was updated. We could not confirm sign-out from your other sessions. Sign out before leaving a shared device."}</p>}
        {state === "invalid" && <Link href="/auth/forgot-password" className="mt-5 inline-flex rounded-xl bg-[#5EEAD4] px-4 py-3 text-sm font-semibold text-[#102822]">Request a new reset link</Link>}
        <Link href="/features" className="mt-5 block text-sm font-semibold text-[#DCC9FD] underline">Back to sign in</Link>
      </section>
    </main>
  )
}
