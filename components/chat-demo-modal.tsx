"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import { Loader2, Menu, MessageSquare, Pencil, Plus, Send, Settings, Trash2, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { WellnessAuthGate, useGuestChat } from "@/components/wellness-auth-gate"

interface ChatDemoModalProps {
  isOpen: boolean
  onClose: () => void
}

type ChatMessage = { role: "user" | "assistant"; content: string }
type Conversation = { id: string; title: string; created_at: string; updated_at: string; messages?: ChatMessage[] }

function SignedInChat({ onClose }: { onClose: () => void }) {
  const isGuest = useGuestChat()
  const chatPrivacyNoticeId = useId()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [textInput, setTextInput] = useState("")
  const [firstName, setFirstName] = useState("")
  const [nameDraft, setNameDraft] = useState("")
  const [assistantName, setAssistantName] = useState("Hamboi")
  const [assistantDraft, setAssistantDraft] = useState("Hamboi")
  const [showSettings, setShowSettings] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingChat, setLoadingChat] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [renameTarget, setRenameTarget] = useState<Conversation | null>(null)
  const [renameDraft, setRenameDraft] = useState("")
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const loadConversations = useCallback(async () => {
    if (isGuest) { setConversations([]); setLoadingList(false); return }
    setLoadingList(true)
    try {
      const response = await fetch("/api/chat/conversations")
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not load conversations")
      setConversations(data.conversations || [])
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load conversations")
    } finally {
      setLoadingList(false)
    }
  }, [isGuest])

  useEffect(() => {
    let active = true
    async function loadProfile() {
      const supabase = createClient()
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!active || !data.user) return
      const metadata = data.user.user_metadata || {}
      const storedName = typeof metadata.display_name === "string" ? metadata.display_name : ""
      const accountName = storedName || (typeof metadata.full_name === "string" ? metadata.full_name : "") || (typeof metadata.name === "string" ? metadata.name : "")
      const assistant = typeof metadata.assistant_name === "string" && metadata.assistant_name.trim()
        ? metadata.assistant_name.trim()
        : "Hamboi"
      setFirstName(accountName.trim().split(/\s+/)[0] || "")
      setNameDraft(accountName)
      setAssistantName(assistant)
      setAssistantDraft(assistant)
    }
    void loadProfile()
    void loadConversations()
    return () => { active = false }
  }, [loadConversations])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isProcessing])

  const openConversation = async (id: string) => {
    setActiveId(id)
    setShowHistory(false)
    setLoadingChat(true)
    setError("")
    try {
      const response = await fetch(`/api/chat/conversations/${id}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not open this conversation")
      setMessages(Array.isArray(data.conversation.messages) ? data.conversation.messages : [])
    } catch (loadError) {
      setMessages([])
      setError(loadError instanceof Error ? loadError.message : "Could not open this conversation")
    } finally {
      setLoadingChat(false)
    }
  }

  const startNewConversation = async () => {
    setError("")
    if (isGuest) { setActiveId(null); setMessages([]); setShowHistory(false); inputRef.current?.focus(); return }
    try {
      const response = await fetch("/api/chat/conversations", { method: "POST" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not start a new chat")
      setConversations((current) => [data.conversation, ...current])
      setActiveId(data.conversation.id)
      setMessages([])
      setShowHistory(false)
      inputRef.current?.focus()
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not start a new chat")
    }
  }

  const saveNames = async () => {
    const supabase = createClient()
    if (!supabase) return
    setSavingProfile(true)
    setError("")
    const displayName = nameDraft.trim().slice(0, 60)
    const chosenAssistant = assistantDraft.trim().slice(0, 24) || "Hamboi"
    const { error: updateError } = await supabase.auth.updateUser({
      data: { display_name: displayName, assistant_name: chosenAssistant },
    })
    if (updateError) {
      setError(updateError.message)
    } else {
      setFirstName(displayName.split(/\s+/)[0] || "")
      setAssistantName(chosenAssistant)
      setAssistantDraft(chosenAssistant)
      setShowSettings(false)
    }
    setSavingProfile(false)
  }

  const renameConversation = async () => {
    if (!renameTarget) return
    const title = renameDraft.trim()
    if (!title) return
    try {
      const response = await fetch(`/api/chat/conversations/${renameTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not rename this chat")
      setConversations((current) => current.map((item) => item.id === renameTarget.id ? data.conversation : item))
      setRenameTarget(null)
    } catch (renameError) {
      setError(renameError instanceof Error ? renameError.message : "Could not rename this chat")
    }
  }

  const deleteConversation = async () => {
    if (!deleteId) return
    try {
      const response = await fetch(`/api/chat/conversations/${deleteId}`, { method: "DELETE" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Could not delete this chat")
      setConversations((current) => current.filter((item) => item.id !== deleteId))
      if (activeId === deleteId) {
        setActiveId(null)
        setMessages([])
      }
      setDeleteId(null)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this chat")
    }
  }

  const sendMessage = async () => {
    const text = textInput.trim()
    if (!text || isProcessing) return
    setIsProcessing(true)
    setError("")
    setTextInput("")
    if (isGuest) {
      const history = messages
      const userTurn: ChatMessage = { role: "user", content: text }
      setMessages((current) => [...current, userTurn])
      try {
        const response = await fetch("/api/voice-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, assistantName, history }) })
        const data = await response.json()
        if (!response.ok || !data.response) throw new Error(data.error || "I couldn’t send that just now. Please try again.")
        setMessages((current) => [...current, { role: "assistant", content: data.response }])
      } catch (guestError) {
        setMessages((current) => current[current.length - 1]?.role === "user" && current[current.length - 1]?.content === text ? current.slice(0, -1) : current)
        setError(guestError instanceof Error ? guestError.message : "I couldn’t send that just now. Please try again.")
        setTextInput(text)
      } finally { setIsProcessing(false); inputRef.current?.focus() }
      return
    }
    let conversationId = activeId
    try {
      if (!conversationId) {
        const createResponse = await fetch("/api/chat/conversations", { method: "POST" })
        const createData = await createResponse.json()
        if (!createResponse.ok) throw new Error(createData.error || "Could not start a new chat")
        conversationId = createData.conversation.id
        setActiveId(conversationId)
        setConversations((current) => [createData.conversation, ...current])
      }
      const userTurn: ChatMessage = { role: "user", content: text }
      setMessages((current) => [...current, userTurn])
      const response = await fetch("/api/voice-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversationId, assistantName }),
      })
      const data = await response.json()
      if (!response.ok || !data.response) throw new Error(data.error || "I couldn’t send that just now. Please try again.")
      setMessages((current) => [...current, { role: "assistant", content: data.response }])
      setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, title: data.title || item.title, updated_at: new Date().toISOString() } : item).sort((a, b) => b.updated_at.localeCompare(a.updated_at)))
      void loadConversations()
    } catch (sendError) {
      setMessages((current) => current[current.length - 1]?.role === "user" && current[current.length - 1]?.content === text ? current.slice(0, -1) : current)
      setError(sendError instanceof Error ? sendError.message : "I couldn’t send that just now. Please try again.")
      setTextInput(text)
    } finally {
      setIsProcessing(false)
      inputRef.current?.focus()
    }
  }

  const activeConversation = conversations.find((item) => item.id === activeId)

  return (
    <div className="relative grid h-[min(92vh,900px)] w-full max-w-6xl grid-rows-[auto_1fr] overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#06080F] text-[#F5F5F5] shadow-2xl shadow-black/50">
      <header className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0D1120] px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={() => setShowHistory(true)} aria-label="Open saved conversations" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] text-[#A5A5A5] hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8] md:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#0CF2C8]/15 bg-[#0CF2C8]/[0.08] text-[#0CF2C8]"><MessageSquare className="h-5 w-5" /></div>
          <div className="min-w-0">
            <p className="truncate font-serif text-xl font-semibold sm:text-2xl">{assistantName}</p>
            <p className="truncate text-xs text-[#8B8B8B]">{isGuest ? "Guest chat · No saved history" : activeConversation?.title || "Chat with Hamboi"}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => setShowSettings(true)} aria-label="Personalize names" className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] px-3 text-sm text-[#A5A5A5] hover:border-[#C084FC]/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]">
            <Settings className="h-4 w-4" /><span className="hidden sm:inline">Personalize</span>
          </button>
          <button type="button" onClick={onClose} aria-label="Close chat" className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A5A5A5] hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><X className="h-5 w-5" /></button>
        </div>
      </header>

      <div className="grid min-h-0 grid-cols-1 md:grid-cols-[260px_1fr]">
        <aside className="hidden min-h-0 flex-col border-r border-white/[0.07] bg-[#0D1120]/75 p-4 md:flex">
          <button type="button" onClick={startNewConversation} className="mb-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0CF2C8] px-4 text-sm font-semibold text-[#06080F] hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Plus className="h-4 w-4" />New chat</button>
          <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B8B8B]">Your conversations</p>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {loadingList ? <p className="px-2 py-4 text-sm text-[#8B8B8B]">Loading chats…</p> : conversations.length === 0 ? <p className="px-2 py-4 text-sm leading-6 text-[#8B8B8B]">Your saved chats will live here.</p> : conversations.map((item) => (
              <div key={item.id} className={`group flex items-center gap-1 rounded-xl border px-2 py-1 ${item.id === activeId ? "border-[#0CF2C8]/20 bg-[#0CF2C8]/[0.06]" : "border-transparent hover:bg-white/[0.04]"}`}>
                <button type="button" onClick={() => void openConversation(item.id)} className="min-w-0 flex-1 py-2 text-left focus-visible:outline-none">
                  <span className="block truncate text-sm text-[#E5E7EB]">{item.title}</span>
                  <span className="mt-1 block text-[11px] text-[#777B86]">{new Date(item.updated_at).toLocaleDateString()}</span>
                </button>
                <button type="button" onClick={() => { setRenameTarget(item); setRenameDraft(item.title) }} aria-label={`Rename ${item.title}`} className="rounded-lg p-2 text-[#777B86] opacity-70 hover:bg-white/[0.06] hover:text-white"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setDeleteId(item.id)} aria-label={`Delete ${item.title}`} className="rounded-lg p-2 text-[#777B86] opacity-70 hover:bg-white/[0.06] hover:text-[#E9D5FF]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] leading-5 text-[#777B86]">These chats are saved to your account.</p>
        </aside>

        <section className="relative flex min-h-0 flex-col bg-[radial-gradient(ellipse_at_top,rgba(12,242,200,0.035),transparent_44%),#06080F]">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-8">
            {!activeId && messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center text-center">
                <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] border border-[#0CF2C8]/20 bg-[#0CF2C8]/[0.06] text-[#0CF2C8]"><MessageSquare className="h-7 w-7" /></span>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0CF2C8]">A space to be heard</p>
                <h2 className="font-serif text-3xl font-semibold sm:text-4xl">{firstName ? `Hi, ${firstName}.` : "Hi there."}</h2>
                <p className="mt-3 max-w-md text-sm leading-7 text-[#A5A5A5]">What’s on your mind today? Take your time and share only what you’re comfortable sharing.</p>
                {conversations.length === 0 && !loadingList && <button type="button" onClick={startNewConversation} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#0CF2C8]/25 px-4 text-sm font-semibold text-[#0CF2C8] hover:bg-[#0CF2C8]/[0.06]"><Plus className="h-4 w-4" />Start a conversation</button>}
              </div>
            ) : loadingChat ? (
              <div className="flex h-full items-center justify-center gap-3 text-sm text-[#A5A5A5]" role="status"><Loader2 className="h-4 w-4 animate-spin text-[#0CF2C8]" />Opening your conversation…</div>
            ) : (
              <div className="mx-auto max-w-3xl space-y-5">
                {messages.map((message, index) => (
                  <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    <article className={`max-w-[88%] rounded-[20px] px-4 py-3.5 sm:max-w-[78%] sm:px-5 ${message.role === "user" ? "rounded-tr-md border border-[#0CF2C8]/15 bg-[#0CF2C8]/[0.08]" : "rounded-tl-md border border-white/[0.07] bg-[#0D1120]"}`}>
                      {message.role === "assistant" && <p className="mb-1.5 text-xs font-semibold text-[#0CF2C8]">{assistantName}</p>}
                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#E7E8EC]">{message.content}</p>
                    </article>
                  </div>
                ))}
                {isProcessing && <div className="flex items-center gap-2 text-sm text-[#8B8B8B]"><Loader2 className="h-4 w-4 animate-spin text-[#C084FC]" />{assistantName} is thinking…</div>}
                <div ref={endRef} />
              </div>
            )}
          </div>

          {error && <div role="alert" className="mx-4 mb-3 rounded-xl border border-[#C084FC]/20 bg-[#7C3AED]/[0.09] px-4 py-3 text-sm text-[#E9D5FF] sm:mx-8">{error}</div>}
          <div className="border-t border-white/[0.06] bg-[#0D1120]/90 px-4 pb-4 pt-3 sm:px-8">
            <p className="mx-auto mb-2 max-w-3xl text-xs leading-5 text-[#8B8B8B]">A supportive AI companion, not a therapist or a replacement for a trusted person.</p>
            <p id={chatPrivacyNoticeId} className="mx-auto mb-2 max-w-3xl text-xs leading-5 text-[#A5A5A5]">
              Hamboi may send your message and recent chat history to an AI provider to generate a reply.{" "}
              {isGuest
                ? "Hamboi doesn’t add guest chats to account history."
                : "Hamboi saves signed-in conversations to your account."}{" "}
              Avoid sharing details that identify you or others.
            </p>
            <form onSubmit={(event) => { event.preventDefault(); void sendMessage() }} className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-white/[0.1] bg-[#0F1219] p-2 focus-within:border-[#0CF2C8]/50 focus-within:ring-2 focus-within:ring-[#0CF2C8]/10">
              <textarea ref={inputRef} value={textInput} onChange={(event) => setTextInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void sendMessage() } }} rows={1} placeholder={`Message ${assistantName}…`} aria-label="Write a message" aria-describedby={chatPrivacyNoticeId} disabled={isProcessing} className="max-h-32 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm leading-6 text-[#F5F5F5] placeholder:text-[#777B86] focus:outline-none disabled:opacity-60" />
              <button type="submit" disabled={!textInput.trim() || isProcessing} aria-label="Send message" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0CF2C8] text-[#06080F] transition hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40">{isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}</button>
            </form>
            <p className="mt-2 text-center text-[11px] text-[#777B86]">Enter to send · Shift + Enter for a new line</p>
          </div>
        </section>
      </div>

      {showHistory && <div className="absolute inset-0 z-30 flex md:hidden">
        <button type="button" aria-label="Close saved conversations" onClick={() => setShowHistory(false)} className="absolute inset-0 bg-black/70" />
        <aside className="relative flex w-[min(86vw,330px)] flex-col border-r border-white/[0.08] bg-[#0D1120] p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between"><h3 className="font-serif text-xl">Your conversations</h3><button onClick={() => setShowHistory(false)} aria-label="Close list" className="rounded-lg p-2 text-[#A5A5A5]"><X className="h-5 w-5" /></button></div>
          <button type="button" onClick={() => void startNewConversation()} className="mb-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0CF2C8] text-sm font-semibold text-[#06080F]"><Plus className="h-4 w-4" />New chat</button>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {conversations.map((item) => <div key={item.id} className="flex items-center gap-1 rounded-xl border border-white/[0.05] px-2 py-1"><button onClick={() => void openConversation(item.id)} className="min-w-0 flex-1 py-2 text-left"><span className="block truncate text-sm">{item.title}</span><span className="text-[11px] text-[#777B86]">{new Date(item.updated_at).toLocaleDateString()}</span></button><button onClick={() => { setRenameTarget(item); setRenameDraft(item.title) }} aria-label={`Rename ${item.title}`} className="p-2 text-[#8B8B8B]"><Pencil className="h-4 w-4" /></button><button onClick={() => setDeleteId(item.id)} aria-label={`Delete ${item.title}`} className="p-2 text-[#8B8B8B]"><Trash2 className="h-4 w-4" /></button></div>)}
            {!loadingList && conversations.length === 0 && <p className="py-4 text-sm text-[#8B8B8B]">No saved chats yet. Start a new one whenever you’re ready.</p>}
          </div>
          <p className="mt-4 text-xs text-[#777B86]">These chats are saved to your account.</p>
        </aside>
      </div>}

      {(showSettings || renameTarget || deleteId) && <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        {showSettings && <section role="dialog" aria-modal="true" aria-labelledby="profile-settings-title" className="w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#0D1120] p-5 shadow-2xl sm:p-7">
          <div className="mb-5 flex items-start justify-between"><div><p className="mb-1 text-xs uppercase tracking-[0.18em] text-[#0CF2C8]">Make it yours</p><h3 id="profile-settings-title" className="font-serif text-2xl">Personalize your chat</h3></div><button onClick={() => setShowSettings(false)} aria-label="Close settings" className="p-2 text-[#A5A5A5]"><X className="h-5 w-5" /></button></div>
          <label className="mb-4 block text-sm text-[#D4D5DA]">What should I call you?<input value={nameDraft} maxLength={60} onChange={(event) => setNameDraft(event.target.value)} placeholder="Your name (optional)" className="mt-2 min-h-11 w-full rounded-xl border border-white/[0.08] bg-[#0F1219] px-3 text-sm text-white placeholder:text-[#777B86] focus:border-[#0CF2C8]/50 focus:outline-none" /></label>
          <label className="block text-sm text-[#D4D5DA]">What would you like to call me?<input value={assistantDraft} maxLength={24} onChange={(event) => setAssistantDraft(event.target.value)} placeholder="Hamboi" className="mt-2 min-h-11 w-full rounded-xl border border-white/[0.08] bg-[#0F1219] px-3 text-sm text-white placeholder:text-[#777B86] focus:border-[#0CF2C8]/50 focus:outline-none" /></label>
          <p className="mt-3 text-xs leading-5 text-[#8B8B8B]">These names are saved with your account and used only in your chat.</p>
          <div className="mt-6 flex justify-end gap-2"><button onClick={() => setShowSettings(false)} className="min-h-10 rounded-xl border border-white/[0.1] px-4 text-sm text-[#A5A5A5]">Cancel</button><button disabled={savingProfile} onClick={() => void saveNames()} className="min-h-10 rounded-xl bg-[#0CF2C8] px-4 text-sm font-semibold text-[#06080F] disabled:opacity-50">{savingProfile ? "Saving…" : "Save names"}</button></div>
        </section>}
        {renameTarget && <section role="dialog" aria-modal="true" aria-labelledby="rename-title" className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#0D1120] p-5"><h3 id="rename-title" className="font-serif text-2xl">Rename conversation</h3><input value={renameDraft} maxLength={80} onChange={(event) => setRenameDraft(event.target.value)} className="mt-4 min-h-11 w-full rounded-xl border border-white/[0.08] bg-[#0F1219] px-3 text-sm text-white focus:border-[#0CF2C8]/50 focus:outline-none" /><div className="mt-5 flex justify-end gap-2"><button onClick={() => setRenameTarget(null)} className="min-h-10 rounded-xl border border-white/[0.1] px-4 text-sm">Cancel</button><button onClick={() => void renameConversation()} className="min-h-10 rounded-xl bg-[#0CF2C8] px-4 text-sm font-semibold text-[#06080F]">Save title</button></div></section>}
        {deleteId && <section role="alertdialog" aria-modal="true" aria-labelledby="delete-chat-title" className="w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#0D1120] p-5"><h3 id="delete-chat-title" className="font-serif text-2xl">Delete this conversation?</h3><p className="mt-2 text-sm leading-6 text-[#A5A5A5]">This removes it from your saved chats and can’t be undone.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setDeleteId(null)} className="min-h-10 rounded-xl border border-white/[0.1] px-4 text-sm">Keep it</button><button onClick={() => void deleteConversation()} className="min-h-10 rounded-xl border border-[#C084FC]/25 bg-[#7C3AED]/15 px-4 text-sm font-semibold text-[#E9D5FF]">Delete chat</button></div></section>}
      </div>}
    </div>
  )
}

export function ChatDemoModal({ isOpen, onClose }: ChatDemoModalProps) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-2 backdrop-blur-sm sm:p-5">
      <div className="relative w-full max-w-6xl">
        <button type="button" onClick={onClose} aria-label="Close chat" className="absolute right-2 top-2 z-[60] flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0D1120] text-[#A5A5A5] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><X className="h-5 w-5" /></button>
        <WellnessAuthGate allowGuest>
          <SignedInChat onClose={onClose} />
        </WellnessAuthGate>
      </div>
    </div>
  )
}
