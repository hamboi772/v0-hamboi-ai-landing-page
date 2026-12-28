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
    <div className="hamboi-chat-shell relative grid h-[calc(100dvh-1.5rem)] max-h-[860px] w-full max-w-6xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[1.4rem] border border-[#C4A1F6]/25 bg-[#100D20] font-sans text-[#F7F3FC] shadow-[0_24px_76px_rgba(6,5,17,0.64)] sm:h-[min(90dvh,860px)] sm:rounded-[1.75rem]">
      <header className="flex items-center justify-between gap-2 border-b border-[#C4A1F6]/15 bg-gradient-to-r from-[#232342] via-[#1E1B2E] to-[#1A1A3E] px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          {!isGuest && <button type="button" onClick={() => setShowHistory(true)} aria-label="Open saved conversations" aria-expanded={showHistory} className="flex size-11 shrink-0 items-center justify-center rounded-[0.875rem] border border-[#C4A1F6]/20 text-[#E6DFF0] hover:bg-[#C4A1F6]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8] md:hidden">
            <Menu className="size-5" aria-hidden="true" />
          </button>}
          <div className="hidden size-11 shrink-0 items-center justify-center rounded-[1rem] border border-[#0CF2C8]/25 bg-[#0CF2C8]/10 text-[#0CF2C8] sm:flex"><MessageSquare className="size-5" aria-hidden="true" /></div>
          <div className="min-w-0">
            <p className="truncate font-serif text-2xl font-bold leading-tight sm:text-3xl">{assistantName}</p>
            <p className="truncate text-xs text-[#BAB2CC]">{isGuest ? "Guest chat · No saved history" : activeConversation?.title || "Chat with Hamboi"}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {isGuest && <button type="button" onClick={() => void startNewConversation()} aria-label="Start a new guest chat" className="flex min-h-11 items-center gap-2 rounded-[0.875rem] border border-[#C4A1F6]/20 px-3 text-sm text-[#E6DFF0] hover:bg-[#C4A1F6]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><Plus className="size-4" aria-hidden="true" /><span className="hidden sm:inline">New chat</span></button>}
          <button type="button" onClick={() => setShowSettings(true)} aria-label="Personalize names" className="flex h-11 items-center gap-2 rounded-[0.875rem] border border-[#C4A1F6]/20 px-3 text-sm text-[#E6DFF0] hover:bg-[#C4A1F6]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]">
            <Settings className="h-4 w-4" /><span className="hidden sm:inline">Personalize</span>
          </button>
          <button type="button" onClick={onClose} aria-label="Close chat" className="flex size-11 items-center justify-center rounded-[0.875rem] text-[#E6DFF0] hover:bg-[#C4A1F6]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><X className="h-5 w-5" /></button>
        </div>
      </header>

      <div className={`grid min-h-0 min-w-0 grid-cols-1 ${isGuest ? "" : "md:grid-cols-[242px_minmax(0,1fr)] lg:grid-cols-[264px_minmax(0,1fr)]"}`}>
        {!isGuest && <aside aria-label="Saved conversations" className="hidden min-h-0 flex-col border-r border-[#C4A1F6]/15 bg-[#1E1B2E] p-4 md:flex lg:p-5">
          <button type="button" onClick={startNewConversation} className="mb-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-[0.875rem] bg-[#0CF2C8] px-4 text-sm font-semibold text-[#100D20] hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Plus className="h-4 w-4" />New chat</button>
          <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#BAB2CC]">Your conversations</p>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {loadingList ? <p className="px-2 py-4 text-sm text-[#BAB2CC]">Loading chats…</p> : conversations.length === 0 ? <p className="px-2 py-4 text-sm leading-6 text-[#BAB2CC]">Your saved chats will live here.</p> : conversations.map((item) => (
              <div key={item.id} className={`group flex items-center gap-1 rounded-[0.875rem] border px-2 py-1 ${item.id === activeId ? "border-[#0CF2C8]/30 bg-[#0CF2C8]/[0.08]" : "border-transparent hover:bg-[#C4A1F6]/10"}`}>
                <button type="button" onClick={() => void openConversation(item.id)} aria-current={item.id === activeId ? "true" : undefined} className="min-w-0 flex-1 rounded-[0.625rem] py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]">
                  <span className="block truncate text-sm text-[#F2EEF9]">{item.title}</span>
                  <span className="mt-1 block text-[11px] text-[#AAA2BF]">{new Date(item.updated_at).toLocaleDateString()}</span>
                </button>
                <button type="button" onClick={() => { setRenameTarget(item); setRenameDraft(item.title) }} aria-label={`Rename ${item.title}`} className="flex size-9 shrink-0 items-center justify-center rounded-[0.75rem] text-[#C7BFD9] hover:bg-[#C4A1F6]/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setDeleteId(item.id)} aria-label={`Delete ${item.title}`} className="flex size-9 shrink-0 items-center justify-center rounded-[0.75rem] text-[#C7BFD9] hover:bg-[#C4A1F6]/15 hover:text-[#F0DFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-[#C4A1F6]/15 pt-3 text-xs leading-5 text-[#AAA2BF]">These chats are saved to your account.</p>
        </aside>}

        <section className="relative flex min-h-0 min-w-0 flex-col bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.16),transparent_62%),#100D20]">
          <div className="min-h-0 flex-1 overscroll-y-contain overflow-y-auto px-4 py-4 sm:px-8 sm:py-7">
            {!activeId && messages.length === 0 ? (
              <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center text-center">
                <span className="mb-4 flex size-14 items-center justify-center rounded-[20px] border border-[#C4A1F6]/30 bg-[#232342] text-[#0CF2C8] sm:mb-6 sm:size-[4.25rem]"><MessageSquare className="h-7 w-7" /></span>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0CF2C8]">A space to be heard</p>
                <h2 className="font-serif text-4xl font-bold leading-none sm:text-5xl">{firstName ? `Hi, ${firstName}.` : "Hi there."}</h2>
                <p className="mt-3 max-w-md text-sm leading-7 text-[#C7BFD9]">What’s on your mind today? Take your time and share only what you’re comfortable sharing.</p>
                {!isGuest && conversations.length === 0 && !loadingList && <button type="button" onClick={startNewConversation} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-[0.875rem] border border-[#0CF2C8]/25 px-4 text-sm font-semibold text-[#0CF2C8] hover:bg-[#0CF2C8]/[0.06]"><Plus className="h-4 w-4" />Start a conversation</button>}
              </div>
            ) : loadingChat ? (
              <div className="flex h-full items-center justify-center gap-3 text-sm text-[#C7BFD9]" role="status"><Loader2 className="h-4 w-4 animate-spin text-[#0CF2C8]" />Opening your conversation…</div>
            ) : (
              <div role="log" aria-label="Messages" className="mx-auto max-w-[44rem] space-y-4 sm:space-y-5">
                {messages.map((message, index) => (
                  <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    <article className={`min-w-0 max-w-[92%] rounded-[20px] border px-4 py-3 sm:max-w-[80%] sm:px-5 ${message.role === "user" ? "rounded-br-md border-[#0CF2C8]/25 bg-[#153234]" : "rounded-bl-md border-[#C4A1F6]/20 bg-[#232342]"}`}>
                      <p className={`mb-1 text-xs font-semibold ${message.role === "assistant" ? "text-[#CDB2FF]" : "text-[#7AF4DB]"}`}>{message.role === "assistant" ? assistantName : "You"}</p>
                      <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-[0.9375rem] leading-[1.65] text-[#F2EEF9]">{message.content}</p>
                    </article>
                  </div>
                ))}
                {isProcessing && <div className="flex items-center gap-2 text-sm text-[#BAB2CC]"><Loader2 className="h-4 w-4 animate-spin text-[#C4A1F6]" />{assistantName} is thinking…</div>}
                <div ref={endRef} />
              </div>
            )}
          </div>

          {error && <div role="alert" className="mx-4 mb-3 rounded-[0.875rem] border border-[#C4A1F6]/20 bg-[#7C3AED]/[0.09] px-4 py-3 text-sm text-[#F0DFFF] sm:mx-8">{error}</div>}
          <div className="shrink-0 border-t border-[#C4A1F6]/20 bg-[#1E1B2E] px-3 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-8 sm:pb-4 sm:pt-3">
            <p className="mx-auto mb-2 max-w-3xl text-xs leading-5 text-[#BAB2CC]">A supportive AI companion, not a therapist or an emergency service. <a href="/resources" target="_blank" rel="noopener noreferrer" className="font-semibold underline text-[#0CF2C8]">Urgent help and resources</a>.</p>
            <p id={chatPrivacyNoticeId} className="mx-auto mb-2 max-w-3xl border-l-2 border-[#C4A1F6]/55 pl-2 text-xs leading-[1.35] text-[#E6DFF0] sm:mb-3 sm:pl-3 sm:leading-5">
              Hamboi may send your message and recent chat history to an AI provider to generate a reply.{" "}
              {isGuest
                ? "Hamboi doesn’t add guest chats to account history."
                : "Hamboi saves signed-in conversations to your account."}{" "}
              Avoid sharing details that identify you or others.
            </p>
            <form onSubmit={(event) => { event.preventDefault(); void sendMessage() }} className="mx-auto flex max-w-3xl items-end gap-2 rounded-[1rem] border border-[#C4A1F6]/30 bg-[#171326] p-1.5 shadow-inner focus-within:border-[#0CF2C8]/65 focus-within:ring-2 focus-within:ring-[#0CF2C8]/15 sm:p-2">
              <textarea ref={inputRef} value={textInput} onChange={(event) => setTextInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void sendMessage() } }} rows={1} placeholder={`Message ${assistantName}…`} aria-label="Write a message" aria-describedby={chatPrivacyNoticeId} disabled={isProcessing} className="max-h-28 min-h-11 min-w-0 flex-1 resize-y bg-transparent px-2.5 py-2.5 text-base leading-6 text-[#F7F3FC] placeholder:text-[#BAB2CC] focus:outline-none disabled:opacity-60 sm:max-h-32" />
              <button type="submit" disabled={!textInput.trim() || isProcessing} aria-label="Send message" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.875rem] bg-[#0CF2C8] text-[#100D20] transition hover:bg-[#72F7DE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40">{isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}</button>
            </form>
            <p className="mt-2 hidden text-center text-[11px] text-[#BAB2CC] sm:block">Enter to send · Shift + Enter for a new line</p>
          </div>
        </section>
      </div>

      {!isGuest && showHistory && <div className="absolute inset-0 z-30 flex md:hidden">
        <button type="button" aria-label="Close saved conversations" onClick={() => setShowHistory(false)} className="absolute inset-0 bg-black/70" />
        <aside aria-label="Saved conversations" className="relative flex w-[min(86vw,330px)] min-h-0 flex-col border-r border-[#C4A1F6]/25 bg-[#1E1B2E] p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between"><h3 className="font-serif text-xl">Your conversations</h3><button onClick={() => setShowHistory(false)} aria-label="Close list" className="rounded-[0.75rem] p-2 text-[#C7BFD9]"><X className="h-5 w-5" /></button></div>
          <button type="button" onClick={() => void startNewConversation()} className="mb-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-[0.875rem] bg-[#0CF2C8] text-sm font-semibold text-[#100D20]"><Plus className="h-4 w-4" />New chat</button>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {conversations.map((item) => <div key={item.id} className="flex items-center gap-1 rounded-[0.875rem] border border-white/[0.05] px-2 py-1"><button onClick={() => void openConversation(item.id)} aria-current={item.id === activeId ? "true" : undefined} className="min-w-0 flex-1 rounded-[0.625rem] py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><span className="block truncate text-sm">{item.title}</span><span className="text-[11px] text-[#AAA2BF]">{new Date(item.updated_at).toLocaleDateString()}</span></button><button onClick={() => { setRenameTarget(item); setRenameDraft(item.title) }} aria-label={`Rename ${item.title}`} className="flex min-h-11 min-w-11 items-center justify-center rounded-[0.75rem] text-[#E6DFF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><Pencil className="h-4 w-4" /></button><button onClick={() => setDeleteId(item.id)} aria-label={`Delete ${item.title}`} className="flex min-h-11 min-w-11 items-center justify-center rounded-[0.75rem] text-[#E6DFF0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8]"><Trash2 className="h-4 w-4" /></button></div>)}
            {!loadingList && conversations.length === 0 && <p className="py-4 text-sm text-[#BAB2CC]">No saved chats yet. Start a new one whenever you’re ready.</p>}
          </div>
          <p className="mt-4 text-xs text-[#AAA2BF]">These chats are saved to your account.</p>
        </aside>
      </div>}

      {(showSettings || renameTarget || deleteId) && <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        {showSettings && <section role="dialog" aria-modal="true" aria-labelledby="profile-settings-title" className="w-full max-w-md rounded-[1rem] border border-white/[0.1] bg-[#1E1B2E] p-5 shadow-2xl sm:p-7">
          <div className="mb-5 flex items-start justify-between"><div><p className="mb-1 text-xs uppercase tracking-[0.18em] text-[#0CF2C8]">Make it yours</p><h3 id="profile-settings-title" className="font-serif text-2xl">Personalize your chat</h3></div><button onClick={() => setShowSettings(false)} aria-label="Close settings" className="p-2 text-[#C7BFD9]"><X className="h-5 w-5" /></button></div>
          <label className="mb-4 block text-sm text-[#E6DFF0]">What should I call you?<input value={nameDraft} maxLength={60} onChange={(event) => setNameDraft(event.target.value)} placeholder="Your name (optional)" className="mt-2 min-h-11 w-full rounded-[0.875rem] border border-white/[0.08] bg-[#171326] px-3 text-sm text-white placeholder:text-[#AAA2BF] focus:border-[#0CF2C8]/50 focus:outline-none" /></label>
          <label className="block text-sm text-[#E6DFF0]">What would you like to call me?<input value={assistantDraft} maxLength={24} onChange={(event) => setAssistantDraft(event.target.value)} placeholder="Hamboi" className="mt-2 min-h-11 w-full rounded-[0.875rem] border border-white/[0.08] bg-[#171326] px-3 text-sm text-white placeholder:text-[#AAA2BF] focus:border-[#0CF2C8]/50 focus:outline-none" /></label>
          <p className="mt-3 text-xs leading-5 text-[#BAB2CC]">These names are saved with your account and used only in your chat.</p>
          <div className="mt-6 flex justify-end gap-2"><button onClick={() => setShowSettings(false)} className="min-h-10 rounded-[0.875rem] border border-white/[0.1] px-4 text-sm text-[#C7BFD9]">Cancel</button><button disabled={savingProfile} onClick={() => void saveNames()} className="min-h-10 rounded-[0.875rem] bg-[#0CF2C8] px-4 text-sm font-semibold text-[#100D20] disabled:opacity-50">{savingProfile ? "Saving…" : "Save names"}</button></div>
        </section>}
        {renameTarget && <section role="dialog" aria-modal="true" aria-labelledby="rename-title" className="w-full max-w-sm rounded-[1rem] border border-white/[0.1] bg-[#1E1B2E] p-5"><h3 id="rename-title" className="font-serif text-2xl">Rename conversation</h3><input value={renameDraft} maxLength={80} onChange={(event) => setRenameDraft(event.target.value)} className="mt-4 min-h-11 w-full rounded-[0.875rem] border border-white/[0.08] bg-[#171326] px-3 text-sm text-white focus:border-[#0CF2C8]/50 focus:outline-none" /><div className="mt-5 flex justify-end gap-2"><button onClick={() => setRenameTarget(null)} className="min-h-10 rounded-[0.875rem] border border-white/[0.1] px-4 text-sm">Cancel</button><button onClick={() => void renameConversation()} className="min-h-10 rounded-[0.875rem] bg-[#0CF2C8] px-4 text-sm font-semibold text-[#100D20]">Save title</button></div></section>}
        {deleteId && <section role="alertdialog" aria-modal="true" aria-labelledby="delete-chat-title" className="w-full max-w-sm rounded-[1rem] border border-white/[0.1] bg-[#1E1B2E] p-5"><h3 id="delete-chat-title" className="font-serif text-2xl">Delete this conversation?</h3><p className="mt-2 text-sm leading-6 text-[#C7BFD9]">This removes it from your saved chats and can’t be undone.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setDeleteId(null)} className="min-h-10 rounded-[0.875rem] border border-white/[0.1] px-4 text-sm">Keep it</button><button onClick={() => void deleteConversation()} className="min-h-10 rounded-[0.875rem] border border-[#C4A1F6]/25 bg-[#7C3AED]/15 px-4 text-sm font-semibold text-[#F0DFFF]">Delete chat</button></div></section>}
      </div>}
    </div>
  )
}

export function ChatDemoModal({ isOpen, onClose }: ChatDemoModalProps) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0A0716]/85 p-3 backdrop-blur-sm sm:p-5">
      <div className="group relative w-full max-w-6xl">
        <button type="button" onClick={onClose} aria-label="Close chat" className="absolute right-2 top-2 z-[60] flex size-11 items-center justify-center rounded-[0.875rem] border border-[#C4A1F6]/20 bg-[#1E1B2E] text-[#E6DFF0] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CF2C8] group-has-[.hamboi-chat-shell]:hidden"><X className="h-5 w-5" /></button>
        <WellnessAuthGate allowGuest>
          <SignedInChat onClose={onClose} />
        </WellnessAuthGate>
      </div>
    </div>
  )
}
