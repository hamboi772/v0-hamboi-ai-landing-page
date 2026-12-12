"use client"

import { useState } from "react"
import { ArrowDownRight, MessageCircle, X } from "lucide-react"
import Link from "next/link"
import { ChatDemoModal } from "@/components/chat-demo-modal"

export function HeroSection() {
  const [isChatDemoOpen, setIsChatDemoOpen] = useState(false)

  return (
    <>
      <section className="hm-hero" aria-labelledby="home-heading">
        <div className="hm-container hm-hero-grid">
          <div className="hm-hero-copy">
            <p className="hm-kicker">
              <span className="hm-rule" aria-hidden="true" />
              A space for African teenagers
            </p>

            <h1 className="hm-hero-title" id="home-heading">
              Support for the days you can&apos;t <em>find the words</em>
            </h1>

            <p className="hm-hero-lead">
              Check in with yourself, write things out, or talk through what has been on your mind. Start wherever you are.
            </p>

            <div className="hm-hero-actions">
              <button className="hm-button" onClick={() => setIsChatDemoOpen(true)}>
                <MessageCircle size={18} strokeWidth={1.7} aria-hidden="true" />
                Try a chat
              </button>
              <Link className="hm-button hm-button--secondary" href="/features">
                Explore the tools
                <ArrowDownRight size={17} strokeWidth={1.7} aria-hidden="true" />
              </Link>
            </div>

            <p className="hm-hero-footnote">
              A support tool, alongside people and professional care
            </p>
          </div>

          <div className="hm-conversation-preview" aria-label="Example Hamboi conversation">
            <div className="hm-preview-top">
              <div className="hm-preview-brand">
                <span className="hm-preview-brand-mark" aria-hidden="true">H</span>
                <span>Hamboi Mindcare</span>
              </div>
              <span className="hm-preview-label">Example conversation</span>
            </div>

            <div className="hm-preview-body">
              <p className="hm-preview-prompt">
                I don&apos;t really know how to explain what&apos;s going on
              </p>
              <p className="hm-preview-reply">
                You can take your time. We can start with just one part of it—what has been weighing on you today?
              </p>
            </div>

            <div className="hm-preview-bottom">
              <span className="hm-rule" aria-hidden="true" />
              <span>You don&apos;t need perfect words to begin</span>
            </div>
          </div>
        </div>
      </section>

      <ChatDemoModal isOpen={isChatDemoOpen} onClose={() => setIsChatDemoOpen(false)} />
    </>
  )
}
