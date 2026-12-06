"use client"

import type React from "react"
import type { Session, User } from "@supabase/supabase-js"
import { useEffect, useRef, useState } from "react"
import { Loader2, MessageSquare, MoreHorizontal, Pencil, Plus, Send, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient as createSupabaseClient } from "@/lib/supabase/client"

interface ConversationMessage { user: string; ai: string; timestamp: Date }
interface SavedConversation { id: string; title: string; created_at: string; updated_at: string }
const GUEST_HISTORY_KEY = "hamboi-guest-chat-history"
const makeId = () => `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`

export const CHAT_DEMO_VISIBILITY_EVENT = "hamboi:chat-demo-visibility"

export function ChatDemoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [conversation, setConversation] = useState<ConversationMessage[]>([])
  const [savedChats, setSavedChats] = useState<SavedConversation[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [authResolved, setAuthResolved] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [isCreatingChat, setIsCreatingChat] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [textInput, setTextInput] = useState("")
  const [error, setError] = useState("")
  const [displayingMessage, setDisplayingMessage] = useState<string | null>(null)
  const [sheet, setSheet] = useState<"new" | "auth" | null>(null)
  const [authMode, setAuthMode] = useState<"sign-in" | "sign-up">("sign-in")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [authError, setAuthError] = useState("")
  const [menuId, setMenuId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState("")
  const sessionIdRef = useRef(makeId())
  const transferGuestChatRef = useRef(false)
  const textInputRef = useRef<HTMLTextAreaElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const readGuestChat = () => {
    try {
      const raw = window.sessionStorage.getItem(GUEST_HISTORY_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) throw new Error("Invalid guest history")
      return parsed.flatMap((entry: unknown): ConversationMessage[] => {
        if (!entry || typeof entry !== "object") return []
        const message = entry as { user?: unknown; ai?: unknown; timestamp?: unknown }
        if (typeof message.user !== "string" || typeof message.ai !== "string" || typeof message.timestamp !== "string") return []
        const timestamp = new Date(message.timestamp)
        if (Number.isNaN(timestamp.getTime())) return []
        return [{ user: message.user, ai: message.ai, timestamp }]
      })
    } catch { window.sessionStorage.removeItem(GUEST_HISTORY_KEY); return [] }
  }

  const loadChats = async () => {
    const res = await fetch("/api/conversations")
    if (!res.ok) throw new Error("Could not load chats")
    setSavedChats((await res.json()).conversations ?? [])
  }

  useEffect(() => {
    if (!isOpen || !authResolved || userId) return
    if (conversation.length) window.sessionStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(conversation))
    else window.sessionStorage.removeItem(GUEST_HISTORY_KEY)
  }, [conversation, userId, authResolved, isOpen])

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [conversation, displayingMessage])
  useEffect(() => { if (isOpen) setTimeout(() => textInputRef.current?.focus(), 100) }, [isOpen])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent<boolean>(CHAT_DEMO_VISIBILITY_EVENT, { detail: isOpen }))
  }, [isOpen])

  const clearChat = () => {
    setConversation([]); setConversationId(null); setError(""); setDisplayingMessage(null); setTextInput(""); setShowHistory(false); sessionIdRef.current = makeId()
    if (!userId) window.sessionStorage.removeItem(GUEST_HISTORY_KEY)
    setSheet(null)
  }

  const startNewChat = async () => {
    if (userId) {
      clearChat()
      setIsCreatingChat(true)
      try {
        await createSavedChat([], "New chat")
      } catch {
        setError("I couldn't start a new saved chat. Please try again.")
      } finally {
        setIsCreatingChat(false)
      }
    } else if (conversation.length) {
      setSheet("new")
    } else {
      clearChat()
    }
  }

  const createSavedChat = async (messages: ConversationMessage[] = [], titleOverride?: string) => {
    const title = titleOverride?.trim().slice(0, 70) || messages[0]?.user?.slice(0, 70) || "New chat"
    const res = await fetch("/api/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, messages }) })
    if (!res.ok) throw new Error("Could not save chat")
    const { conversation: saved } = await res.json()
    setConversationId(saved.id); setSavedChats((prev) => [saved, ...prev]); return saved.id as string
  }

  const transferGuestChat = async () => {
    if (transferGuestChatRef.current) return
    const completeMessages = readGuestChat().filter((message) => message.user.trim() && message.ai.trim())
    if (!completeMessages.length) return

    transferGuestChatRef.current = true
    try {
      const savedId = await createSavedChat(completeMessages)
      setConversation(completeMessages)
      setConversationId(savedId)
      window.sessionStorage.removeItem(GUEST_HISTORY_KEY)
    } finally {
      transferGuestChatRef.current = false
    }
  }

  useEffect(() => {
    if (!isOpen) return
    if (new URLSearchParams(window.location.search).get("auth") === "confirmation-error") {
      setError("We couldn't confirm your email. Please sign in again or request a new confirmation email.")
    }
    setAuthResolved(false)
    const supabase = createSupabaseClient()
    if (!supabase) {
      setConversation(readGuestChat())
      setAuthResolved(true)
      return
    }

    let active = true
    const syncSession = async (nextUserId: string | null) => {
      if (!active) return
      setUserId(nextUserId)
      if (nextUserId) {
        try {
          await loadChats()
          await transferGuestChat()
          await loadChats()
        } catch {
          setError("Your saved chats could not be loaded. Please try again.")
        }
      } else {
        setSavedChats([])
        setConversation(readGuestChat())
      }
      if (active) setAuthResolved(true)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      void syncSession(session?.user.id ?? null)
    })
    void supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => syncSession(data.user?.id ?? null)).catch(() => {
      if (active) {
        setConversation(readGuestChat())
        setAuthResolved(true)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [isOpen])

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault()
    setAuthError("")
    const supabase = createSupabaseClient()
    if (!supabase) return setAuthError("Sign in is unavailable right now.")

    try {
      if (authMode === "sign-up") {
        const response = await fetch("/api/auth/sign-up", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        })
        if (!response.ok) {
          const payload = await response.json().catch(() => null)
          return setAuthError(payload?.error ?? "We couldn't create your account. Please try again.")
        }
      }

      const result = await supabase.auth.signInWithPassword({ email, password })

      if (result.error?.code === "email_not_confirmed") {
        return setAuthError("Please confirm your email from the link we sent, then sign in again.")
      }
      if (result.error) return setAuthError("That email or password could not be used. Please try again.")
      if (!result.data.user || !result.data.session) {
        return setAuthError("Sign in was not completed. Your guest chat is still in this tab.")
      }

      await transferGuestChat()
      setUserId(result.data.user.id)
      setSheet(null)
      setEmail("")
      setPassword("")
      await loadChats()
    } catch {
      setAuthError("We couldn't finish signing in or saving this chat. Your guest chat is still in this tab; please try again.")
    }
  }

  const signOut = async () => {
    const supabase = createSupabaseClient()
    if (!supabase) return
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) throw signOutError
      window.sessionStorage.removeItem(GUEST_HISTORY_KEY)
      setUserId(null)
      setSavedChats([])
      setConversation([])
      setConversationId(null)
      setShowHistory(false)
      setAuthResolved(true)
    } catch {
      setError("I couldn't sign you out. Please try again.")
    }
  }

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const userMessage = textInput.trim()
    if (!userMessage || isProcessing || isCreatingChat || !authResolved) return

    setIsProcessing(true)
    setError("")
    setTextInput("")
    const timestamp = new Date()
    setConversation((prev) => [...prev, { user: userMessage, ai: "", timestamp }])

    try {
      let activeId = conversationId
      if (userId && !activeId) activeId = await createSavedChat([], userMessage)
      if (userId && activeId && conversation.length === 0) {
        const title = userMessage.slice(0, 70)
        const titleResponse = await fetch(`/api/conversations/${activeId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        })
        if (titleResponse.ok) {
          const { conversation: updated } = await titleResponse.json()
          setSavedChats((prev) => prev.map((chat) => chat.id === activeId ? updated : chat))
        }
      }

      const res = await fetch("/api/voice-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, sessionId: sessionIdRef.current, conversationId: activeId || undefined }),
      })
      const data = await res.json()
      if (!res.ok || !data.response) throw new Error(data.error || "send failed")

      let index = 0
      setDisplayingMessage("")
      const interval = setInterval(() => {
        if (index < data.response.length) {
          setDisplayingMessage(data.response.slice(0, ++index))
        } else {
          clearInterval(interval)
          setDisplayingMessage(null)
          setConversation((prev) => prev.map((message, messageIndex) => messageIndex === prev.length - 1 ? { ...message, ai: data.response } : message))
          setIsProcessing(false)
        }
      }, 12)
    } catch {
      setConversation((prev) => prev.slice(0, -1))
      setTextInput(userMessage)
      setError("I couldn't send that just now. Please try again.")
      setIsProcessing(false)
    }
  }

  const openSavedChat = async (chat: SavedConversation) => {
    setError("")
    const res = await fetch(`/api/conversations/${chat.id}`)
    if (!res.ok) {
      setError("I couldn't open that chat. Please try again.")
      return
    }
    const { messages } = await res.json()
    const grouped: ConversationMessage[] = []
    for (let i = 0; i < messages.length; i += 2) {
      if (messages[i]?.role === "user" && messages[i + 1]?.role === "assistant") {
        grouped.push({ user: messages[i].content, ai: messages[i + 1].content, timestamp: new Date(messages[i].created_at) })
      }
    }
    setConversation(grouped)
    setConversationId(chat.id)
    setMenuId(null)
    setShowHistory(false)
  }

  const rename = async (id: string) => { if (!editingTitle.trim()) return; const res = await fetch(`/api/conversations/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: editingTitle }) }); if (res.ok) { const { conversation: updated } = await res.json(); setSavedChats((prev) => prev.map((chat) => chat.id === id ? updated : chat)); setEditingId(null) } }
  const remove = async (id: string) => { const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" }); if (res.ok) { setSavedChats((prev) => prev.filter((chat) => chat.id !== id)); if (conversationId === id) clearChat() }; setMenuId(null) }

  if (!isOpen) return null
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4"><div className="absolute inset-0 bg-gradient-to-br from-hamboi-dark-bg via-[#1a1a3e] to-hamboi-dark-bg" /><div className="relative z-10 w-full max-w-3xl h-[95vh] bg-hamboi-dark-card border-2 border-hamboi-purple/40 rounded-3xl shadow-2xl grid grid-rows-[auto_1fr_auto] overflow-hidden">
    <header className="px-6 py-4 bg-[#0f0a1f] border-b border-hamboi-purple/40 flex items-center justify-between"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-gradient-to-br from-hamboi-purple to-hamboi-green flex items-center justify-center"><MessageSquare className="h-5 w-5 text-white" /></div><h2 className="text-lg font-bold text-white">Chat with Hamboi</h2></div><div className="flex items-center gap-2">{userId && <Button type="button" variant="outline" onClick={() => setShowHistory((open) => !open)} className="h-9 border-hamboi-purple/40 text-white sm:hidden">History</Button>}<Button type="button" variant="outline" onClick={startNewChat} disabled={!authResolved || isCreatingChat} className="h-9 border-hamboi-purple/40 text-white"><Plus className="h-4 w-4 mr-1" /> New chat</Button>{userId ? <Button type="button" variant="ghost" onClick={signOut} className="h-9 text-white">Sign out</Button> : authResolved ? <Button type="button" variant="ghost" onClick={() => { setAuthMode("sign-in"); setSheet("auth") }} className="h-9 text-white">Sign in</Button> : null}<button onClick={onClose} className="p-2 rounded-full hover:bg-hamboi-purple/20 text-hamboi-green" aria-label="Close chat"><X className="h-6 w-6" /></button></div></header>
    <div className="min-h-0 flex relative"><aside className={`${showHistory ? "flex absolute inset-y-0 left-0 z-20 w-64" : "hidden"} sm:static sm:flex sm:w-56 sm:shrink-0 flex-col border-r border-hamboi-purple/20 bg-[#0b0818] p-3`}><Button type="button" onClick={startNewChat} className="mb-4 w-full bg-hamboi-purple hover:bg-hamboi-purple/80"><Plus className="h-4 w-4 mr-1" /> New chat</Button>{userId ? <div className="space-y-1 overflow-y-auto"><p className="px-2 pb-2 text-xs uppercase tracking-wide text-white/50">Past chats</p>{savedChats.length === 0 && <p className="px-2 py-3 text-xs text-white/50">Your saved chats will appear here.</p>}{savedChats.map((chat) => <div key={chat.id} className="relative flex items-center gap-1"><button onClick={() => openSavedChat(chat)} className={`min-w-0 flex-1 rounded-lg px-2 py-2 text-left text-xs ${conversationId === chat.id ? "bg-hamboi-purple/20 text-white" : "text-white/80 hover:bg-white/10"}`}><span className="block truncate">{chat.title}</span><span className="text-white/40">{new Date(chat.updated_at).toLocaleDateString()}</span></button><button onClick={() => setMenuId(menuId === chat.id ? null : chat.id)} className="p-1 text-white/40" aria-label="Chat options"><MoreHorizontal className="h-4 w-4" /></button>{menuId === chat.id && <div className="absolute right-0 top-9 z-20 rounded-lg border border-white/10 bg-[#1b1430] p-1 shadow-xl"><button className="flex w-full items-center gap-2 px-2 py-1 text-xs text-white" onClick={() => { setEditingId(chat.id); setEditingTitle(chat.title); setMenuId(null) }}><Pencil className="h-3 w-3" /> Rename</button><button className="flex w-full items-center gap-2 px-2 py-1 text-xs text-red-300" onClick={() => remove(chat.id)}><Trash2 className="h-3 w-3" /> Delete</button></div>}</div>)}{editingId && <div className="mt-2"><input autoFocus value={editingTitle} onChange={(e) => setEditingTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && rename(editingId)} className="w-full rounded bg-white px-2 py-1 text-xs text-black" /><button onClick={() => rename(editingId)} className="mt-1 text-xs text-hamboi-green">Save</button></div>}</div> : <div className="rounded-xl border border-white/10 p-3 text-xs text-white/60"><p>Past chats</p><p className="mt-2">Sign up or log in to save your chats and continue them anytime.</p><Button type="button" onClick={() => setSheet("auth")} size="sm" className="mt-3 w-full bg-hamboi-purple">Sign in</Button></div>}</aside>
    <main className="min-w-0 flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-[#0f0a1f]">{conversation.length === 0 && !displayingMessage && <div className="text-center py-12"><div className="w-16 h-16 rounded-full bg-gradient-to-br from-hamboi-purple/30 to-hamboi-green/30 flex items-center justify-center mx-auto mb-4"><MessageSquare className="h-8 w-8 text-hamboi-green" /></div><h3 className="text-lg font-semibold text-white mb-2">Start a conversation</h3><p className="text-hamboi-text-muted max-w-md mx-auto">Share what's on your mind. I'm here to listen.</p></div>}{conversation.map((msg, idx) => <div key={`${msg.timestamp.toISOString()}-${idx}`} className="space-y-4"><div className="flex justify-end"><div className="bg-gradient-to-br from-hamboi-purple via-indigo-500 to-hamboi-blue text-white rounded-2xl rounded-tr-sm px-5 py-3 max-w-[80%] shadow-lg"><p className="text-sm leading-relaxed">{msg.user}</p></div></div>{(msg.ai || (idx === conversation.length - 1 && displayingMessage !== null)) && <div className="flex justify-start"><div className="bg-gradient-to-br from-hamboi-purple/20 to-hamboi-green/20 rounded-2xl rounded-tl-sm px-5 py-3 max-w-[80%] shadow-lg border-2 border-hamboi-purple/40"><p className="text-sm font-bold text-hamboi-green mb-1">Hamboi</p><p className="text-sm leading-relaxed text-white">{idx === conversation.length - 1 && displayingMessage !== null ? displayingMessage : msg.ai || <Loader2 className="h-4 w-4 animate-spin text-hamboi-purple" />}</p></div></div>}</div>)}<div ref={endRef} /></main></div>
    <div className="flex flex-col bg-[#0f0a1f]">{error && <div className="mx-6 mb-3 p-2 bg-red-950/40 border border-red-700/40 rounded-lg"><p className="text-xs text-red-400">{error}</p></div>}<div className="mx-6 mb-3 p-2 bg-amber-950/40 border border-amber-700/40 rounded-lg"><p className="text-xs text-amber-300 text-center leading-snug">Demo Preview: AI-generated responses. Not a substitute for professional care.</p></div><div className="px-6 pb-4"><form onSubmit={submit} className="relative"><textarea ref={textInputRef} value={textInput} onChange={(e) => setTextInput(e.target.value)} placeholder="Type your message here..." className="w-full bg-white border-2 border-hamboi-purple/20 focus:border-hamboi-purple rounded-2xl px-5 py-3 pr-14 text-[#1a1a2e] placeholder:text-[#888888] focus:outline-none resize-none" rows={2} disabled={isProcessing || isCreatingChat || !authResolved} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); submit() } }} /><Button type="submit" disabled={!textInput.trim() || isProcessing || isCreatingChat || !authResolved} size="icon" className="absolute right-3 bottom-3 rounded-full bg-gradient-to-br from-hamboi-purple to-hamboi-blue text-white">{isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}</Button></form><p className="text-xs text-hamboi-dark/50 text-center mt-1.5">Press Enter to send • Shift+Enter for new line</p></div></div>
    {sheet && <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/50 p-4"><div className="w-full max-w-md rounded-2xl border border-hamboi-purple/40 bg-[#1b1430] p-5 text-white shadow-2xl">{sheet === "new" ? <><h3 className="font-semibold">Start a new chat?</h3><p className="mt-2 text-sm text-white/70">Starting a new chat will clear this one. Sign in to save it first?</p><div className="mt-5 flex flex-col gap-2"><Button onClick={() => { setSheet("auth"); setAuthMode("sign-in") }} className="bg-hamboi-purple">Sign in &amp; save</Button><Button onClick={clearChat} variant="outline" className="border-white/20 text-white">Start new chat</Button><Button onClick={() => setSheet(null)} variant="ghost" className="text-white/70">Cancel</Button></div></> : <form onSubmit={signIn}><h3 className="font-semibold">{authMode === "sign-in" ? "Sign in to save your chat" : "Create your account"}</h3><input required type="email" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="mt-4 w-full rounded-lg bg-white px-3 py-2 text-black" /><input required minLength={6} type="password" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="mt-2 w-full rounded-lg bg-white px-3 py-2 text-black" />{authError && <p className="mt-2 text-xs text-red-300">{authError}</p>}<Button type="submit" className="mt-4 w-full bg-hamboi-purple">{authMode === "sign-in" ? "Sign in & save" : "Create account"}</Button><button type="button" onClick={() => setAuthMode(authMode === "sign-in" ? "sign-up" : "sign-in")} className="mt-3 w-full text-xs text-hamboi-green">{authMode === "sign-in" ? "Need an account? Sign up" : "Already have an account? Sign in"}</button><button type="button" onClick={() => setSheet(null)} className="mt-2 w-full text-xs text-white/60">Cancel</button></form>}</div></div>}
  </div></div>
}
