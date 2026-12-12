"use client"

import { useState } from "react"
import { Check, Copy, Heart } from "lucide-react"

export function DonationSection() {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      window.setTimeout(() => setCopiedField(null), 2000)
    } catch (error) {
      console.error("Could not copy donation details:", error)
    }
  }

  return (
    <section id="donation-section" className="hm-section hm-donation">
      <div className="hm-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Support the project</p>
          <div className="hm-section-copy">
            <h2 className="hm-section-title">Help keep Hamboi available to teens</h2>
            <p className="hm-section-description">
              If you would like to support the work, you can use the account details below.
            </p>
          </div>
        </div>

        <div className="hm-donation-card">
          <div className="hm-donation-bank">
            <span>Bank</span>
            <strong>OPay</strong>
          </div>

          <div className="hm-donation-detail">
            <div>
              <span>Account name</span>
              <strong>Sekinat Arinola Abiodun</strong>
            </div>
            <button className="hm-copy-button" onClick={() => copyToClipboard("Sekinat Arinola Abiodun", "name")}>
              {copiedField === "name" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copiedField === "name" ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="hm-donation-detail">
            <div>
              <span>Account number</span>
              <strong className="hm-account-number">8169533452</strong>
            </div>
            <button className="hm-copy-button" onClick={() => copyToClipboard("8169533452", "number")}>
              {copiedField === "number" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copiedField === "number" ? "Copied" : "Copy"}
            </button>
          </div>

          <p className="hm-donation-thanks">
            <Heart size={15} aria-hidden="true" />
            Thank you for supporting mental wellness
          </p>
        </div>
      </div>
    </section>
  )
}
