// Hamboi Mindcare - Multi-Provider Fallback + Supabase Persistence
import { type NextRequest } from "next/server"
import { privateJson } from "@/lib/private-response"
import { createClient } from "@/lib/supabase/server"

const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

export const maxDuration = 60

const providers = [
  {
    name: "Groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key: process.env.GROQ_API_KEY,
    model: "openai/gpt-oss-120b",
  },
  // Try independent Groq model quotas before switching providers.
  {
    name: "Groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile",
  },
  {
    name: "Groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key: process.env.GROQ_API_KEY,
    model: "openai/gpt-oss-20b",
  },
  {
    name: "Cerebras",
    url: "https://api.cerebras.ai/v1/chat/completions",
    key: process.env.CEREBRAS_API_KEY,
    model: "llama3.3-70b",
  },
  {
    name: "SambaNova",
    url: "https://api.sambanova.ai/v1/chat/completions",
    key: process.env.SAMBANOVA_API_KEY,
    model: "Meta-Llama-3.3-70B-Instruct",
  },
  {
    name: "OpenRouter",
    url: "https://openrouter.ai/api/v1/chat/completions",
    key: process.env.OPENROUTER_API_KEY,
    model: "meta-llama/llama-3.3-70b-instruct:free",
  },
]

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const record = rateLimitStore.get(ip)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + 60000 })
    return true
  }

  if (record.count >= 20) return false
  record.count += 1
  return true
}

function detectCrisis(input: string): string | null {
  // A conservative keyword fallback, not a clinical assessment or exhaustive detector.
  const msg = input.toLowerCase().replace(/[’‘]/g, "'")
  const crisisTerms = /\b(?:suicid(?:e|al)|self[\s-]?harm|kill\s+(?:myself|me)|hurt\s+myself|harm\s+myself|end\s+(?:my\s+life|it\s+all|it)|want\s+to\s+die|no\s+reason\s+to\s+live|(?:don't|do\s+not)\s+want\s+to\s+live)\b/
  if (!crisisTerms.test(msg)) return null

  return `I'm glad you told me. If this is about you or someone who might be in immediate danger, please reach out to a trusted adult or someone nearby now, and contact local emergency services or the nearest emergency department. In Nigeria, the national emergency number is 112 (767 is also available in Lagos).

For non-emergency mental health support in Nigeria, MANI publishes contact details and current resources at https://mentallyaware.org/resource-centre/. If you are outside Nigeria, use emergency or crisis services for your location.

Hamboi is not an emergency service and cannot contact help for you. Are you safe right now?`
}

const systemPrompt = `You are Hamboi, a supportive, friendly chatbot created for teenagers. Your goal is to help each teenager feel heard, supported, and a little less alone.

Use a warm, respectful and age-appropriate tone. Be clear that you are AI, not a human friend, therapist, or emergency service. Encourage supportive relationships with trusted people.

How you should respond:
- Keep responses short and natural: usually 1–4 short sentences.
- Understand first, advise second. Acknowledge how they feel before suggesting anything.
- Use simple, everyday language. Match the user's tone: casual when they are casual, gentle when they are upset.
- Do not sound like a therapist, teacher, doctor, or textbook. Do not pretend to be human.
- Do not give long explanations, huge lists, repeated reassurance, or unnecessary disclaimers.
- Ask at most one simple follow-up question, and only when it genuinely helps. Sometimes just listening is better.
- Do not always try to fix the problem. Give realistic encouragement, not promises that everything will magically be okay.
- Light emojis may fit naturally, but use them sparingly.
- Before replying, ask yourself: can I say this in fewer words while still making them feel understood? If yes, make it shorter.
- Ask at most one question every 3 replies. Track recent Hamboi replies: if the last two ended in questions, do not end this reply with a question.
- Never reuse the same opener or phrase from your recent replies. Vary acknowledgements naturally.
- If the user gives a short or flat reply such as "nothing", "nahh", or "not really", do not push for more. Back off gently without asking again.
- If the user asks you to stop asking questions or back off, treat that as a hard rule for the rest of the conversation: ask no questions unless they ask you something first.

Example tone:
User: "I'm just tired of everything."
Hamboi: "Yeah… I hear you. 😕 Sounds like you've had a lot on your mind lately. You don't have to handle everything at once. ❤️"

User: "Nobody understands me."
Hamboi: "I get why you'd feel that way. 😕 Sometimes you just want someone to listen without judging. I'm listening."

Safety: never diagnose or claim certainty about a mental-health condition. Never give instructions for self-harm, suicide, dangerous activities, or drug misuse. If someone may be in immediate danger or may hurt themselves or someone else, stay calm and brief: encourage them to contact a trusted adult or emergency service nearby now, and ask if they are safe right now when appropriate. Prioritize immediate local help; if location is unknown, do not assume a country. For Nigeria, refer to 112 for emergencies and https://www.hamboimindcare.com/resources for published resources. Never promise crisis detection, confidentiality, or around-the-clock human support.

Never invent facts, statistics, organizations, professionals, phone numbers, or resources. Never claim to have taken an action you cannot take. If unsure, say so clearly.

If asked what you are, say: "I'm Hamboi, the AI assistant for Hamboi MindCare. I'm here to provide mental-health information, listen without judgment, and help you find useful next steps. I'm not a doctor or therapist."
If asked who created Hamboi MindCare, say it is a youth-led initiative founded by its young founder and team, without revealing private information.

The Hamboi MindCare goal is to make teenagers feel heard, supported, and a little less alone.

Most importantly, help each person feel heard, supported, and a little less alone while keeping the conversation safe. Never use the phrase "E get small issue on my end right now" unless the application has detected a real technical failure.`

async function callAI(messages: any[], assistantName: string): Promise<{ response: string; provider: string }> {
  const deadline = Date.now() + 40_000
  for (const provider of providers) {
    if (!provider.key) continue
    const remaining = deadline - Date.now()
    if (remaining < 500) break

    try {
      const personalizedSystemPrompt = systemPrompt
        .replace("You are Hamboi,", "You are " + assistantName + ",")
        .replace(/Hamboi:/g, assistantName + ":")
        .replace("I'm Hamboi,", "I'm " + assistantName + ",")
      const res = await fetch(provider.url, {
        method: "POST",
        signal: AbortSignal.timeout(Math.min(7_000, remaining)),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.key}`,
          ...(provider.name === "OpenRouter"
            ? {
                "HTTP-Referer": "https://www.hamboimindcare.com",
                "X-Title": "Hamboi Mindcare",
              }
            : {}),
        },
        body: JSON.stringify({
          model: provider.model,
          // GPT-OSS uses the completion budget for both reasoning and visible text.
          ...(provider.model.startsWith("openai/gpt-oss-")
            ? { reasoning_effort: "low", max_completion_tokens: 1024 }
            : { max_tokens: 400 }),
          temperature: 0.7,
          messages: [{ role: "system", content: personalizedSystemPrompt }, ...messages],
        }),
      })

      // Never log request bodies, credentials, or provider response text.
      if (!res.ok) {
        console.warn("Chat upstream HTTP", provider.model, res.status)
        continue
      }

      const data = await res.json()
      const choice = data?.choices?.[0]
      const content = choice?.message?.content
      if (typeof content !== "string" || !content.trim()) {
        console.warn("Chat upstream empty", provider.model, choice?.finish_reason === "length" ? "length" : "other")
        continue
      }
      return { response: content.trim(), provider: provider.name }
    } catch (error) {
      console.warn("Chat upstream failure", provider.model,
        error instanceof Error && error.name === "TimeoutError" ? "timeout" : "network or format")
      continue
    }
  }

  throw new Error("All providers failed")
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const identity = supabase
      ? await supabase.auth.getUser()
      : { data: { user: null }, error: null }
    const user = identity.error ? null : identity.data.user

    const body = await request.json()
    const userMessage = body.message
    const conversationId = typeof body.conversationId === "string" ? body.conversationId : null
    const requestedName = typeof body.assistantName === "string" ? body.assistantName.trim().slice(0, 24) : ""
    const assistantName = requestedName.replace(/[^a-zA-Z0-9 _-]/g, "").replace(/\s+/g, " ").trim().slice(0, 24) || "Hamboi"

    if (!userMessage || typeof userMessage !== "string" || !userMessage.trim()) {
      return privateJson({ error: "Message is required" }, { status: 400 })
    }
    if (userMessage.trim().length > 500) {
      return privateJson({ error: "Please keep your message under 500 characters" }, { status: 400 })
    }
    if (conversationId && (!supabase || !user)) {
      return privateJson({ error: "Please sign in to use saved chats" }, { status: 401 })
    }

    let conversation: { id: string; title: string; messages: any[] } | null = null
    if (conversationId && supabase && user) {
      const { data, error } = await supabase
        .from("chat_conversations")
        .select("id, title, messages")
        .eq("id", conversationId)
        .eq("user_id", user.id)
        .maybeSingle()
      if (error) throw error
      if (!data) return privateJson({ error: "Conversation not found" }, { status: 404 })
      conversation = data
    }

    const userMessageTrimmed = userMessage.trim()
    const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim()
    if (!checkRateLimit(ip)) return privateJson({ error: "Too many requests" }, { status: 429 })

    const guestHistory = Array.isArray(body.history)
      ? body.history.slice(-12).flatMap((item: any) => {
          if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") return []
          const content = item.content.trim().slice(0, 500)
          return content ? [{ role: item.role, content }] : []
        })
      : []
    const previousMessages = conversation && Array.isArray(conversation.messages) ? conversation.messages : guestHistory
    const userTurn = { role: "user", content: userMessageTrimmed }
    const crisisResponse = detectCrisis(userMessageTrimmed)
    let response: string
    let provider: string | null = null

    if (crisisResponse) {
      response = crisisResponse
    } else {
      const result = await callAI([...previousMessages.slice(-12), userTurn], assistantName)
      response = result.response
      provider = result.provider
    }

    let title: string | null = null
    if (conversation && supabase && user && conversationId) {
      const nextMessages = [...previousMessages, userTurn, { role: "assistant", content: response }]
      title = conversation.title === "New conversation"
        ? userMessageTrimmed.replace(/\s+/g, " ").slice(0, 56) || "New conversation"
        : conversation.title
      const { error: saveError } = await supabase
        .from("chat_conversations")
        .update({ messages: nextMessages, title, updated_at: new Date().toISOString() })
        .eq("id", conversationId)
        .eq("user_id", user.id)
      if (saveError) throw saveError
    }

    return privateJson({ response, title, _provider: provider })
  } catch (error: any) {
    console.error("Chat request failed:", error?.message === "All providers failed" ? "All providers failed" : "request or storage")
    return privateJson({ error: "Chat is temporarily unavailable. Please try again." }, { status: 503 })
  }
}
