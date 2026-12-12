"use client"

import { useEffect, useState } from "react"
import { Check, Copy, Share2, X } from "lucide-react"

export function ShareAppModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [canNativeShare, setCanNativeShare] = useState(false)
  const shareUrl = typeof window !== "undefined" ? window.location.origin : ""
  const shareText = "Hamboi Mindcare offers teens a place to check in, write, and find a starting point for support."

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && Boolean(navigator.share))
  }, [])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareText + "\n\n" + shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Could not copy the link:", error)
    }
  }

  const handleWhatsAppShare = () => {
    const url = "https://wa.me/?text=" + encodeURIComponent(shareText + "\n\n" + shareUrl)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleXShare = () => {
    const url =
      "https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(shareText) +
      "&url=" +
      encodeURIComponent(shareUrl)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleNativeShare = async () => {
    if (!navigator.share) return
    try {
      await navigator.share({ title: "Hamboi Mindcare", text: shareText, url: shareUrl })
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Could not share Hamboi:", error)
      }
    }
  }

  return (
    <>
      <button className="hm-share-trigger" onClick={() => setIsOpen(true)} aria-label="Share Hamboi Mindcare">
        <Share2 size={18} strokeWidth={1.7} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="hm-modal-backdrop" onClick={() => setIsOpen(false)}>
          <section
            className="hm-share-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hm-share-heading">
              <div>
                <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Share a support resource</p>
                <h2 id="share-title">Share Hamboi Mindcare</h2>
              </div>
              <button className="hm-icon-button" onClick={() => setIsOpen(false)} aria-label="Close share dialog">
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <p className="hm-share-description">{shareText}</p>

            <div className="hm-share-options">
              {canNativeShare && (
                <button className="hm-button" onClick={handleNativeShare}>
                  <Share2 size={17} aria-hidden="true" /> Share
                </button>
              )}
              <button className="hm-button hm-button--secondary" onClick={handleWhatsAppShare}>Share on WhatsApp</button>
              <button className="hm-button hm-button--secondary" onClick={handleXShare}>Share on X</button>
              <button className="hm-button hm-button--secondary" onClick={handleCopyLink}>
                {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                {copied ? "Link copied" : "Copy link"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
