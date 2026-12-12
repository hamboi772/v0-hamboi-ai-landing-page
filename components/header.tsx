"use client"

import { useEffect, useState } from "react"
import { Download, Heart, Menu, Smartphone, X } from "lucide-react"
import Link from "next/link"

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [showIOSInstructions, setShowIOSInstructions] = useState(false)

  useEffect(() => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true

    setIsIOS(isIOSDevice)
    setIsInstallable(isIOSDevice && !isStandalone)

    const handler = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event)
      setIsInstallable(true)
    }

    window.addEventListener("beforeinstallprompt", handler)
    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSInstructions(true)
      return
    }

    if (!deferredPrompt) return

    try {
      await (deferredPrompt as any).prompt()
      const choice = await (deferredPrompt as any).userChoice
      if (choice.outcome === "accepted") setIsInstallable(false)
    } finally {
      setDeferredPrompt(null)
    }
  }

  const closeMenu = () => setIsMobileMenuOpen(false)
  const navLinks = [
    { label: "Features", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Resources", href: "/resources" },
    { label: "Our story", href: "/#our-story" },
    { label: "Safety", href: "/#safety" },
  ]

  return (
    <>
      <header className="hm-site-header">
        <div className="hm-container hm-header-inner">
          <Link
            href="/"
            className="hm-brand"
            title="HAMBOI - Hope And Mind Balance: Outreach Initiative"
            onClick={closeMenu}
          >
            <span className="hm-brand-mark" aria-hidden="true">
              <Heart size={17} strokeWidth={1.7} />
            </span>
            <span className="hm-brand-name">Hamboi Mindcare</span>
          </Link>

          <nav className="hm-main-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hm-header-actions">
            {isInstallable && (
              <button className="hm-icon-button hm-header-install" onClick={handleInstallClick} aria-label="Install Hamboi">
                <Download size={17} strokeWidth={1.7} aria-hidden="true" />
              </button>
            )}
            <Link className="hm-button" href="/features">
              Open my space
            </Link>
          </div>

          <button
            className="hm-menu-toggle"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <nav className="hm-mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={closeMenu}>
                {link.label}
              </Link>
            ))}
            {isInstallable && (
              <button className="hm-button hm-button--secondary" onClick={handleInstallClick}>
                <Download size={17} aria-hidden="true" />
                Install Hamboi
              </button>
            )}
            <Link className="hm-button" href="/features" onClick={closeMenu}>
              Open my space
            </Link>
          </nav>
        )}
      </header>

      {showIOSInstructions && (
        <div
          className="hm-install-backdrop"
          role="presentation"
          onClick={() => setShowIOSInstructions(false)}
        >
          <section
            className="hm-install-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hm-install-heading">
              <div>
                <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Add Hamboi to your home screen</p>
                <h2 id="install-title">Keep your space close</h2>
              </div>
              <button
                className="hm-icon-button"
                onClick={() => setShowIOSInstructions(false)}
                aria-label="Close installation instructions"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <ol className="hm-install-steps">
              <li><span>1</span><p>Tap the Share button at the bottom of Safari</p></li>
              <li><span>2</span><p>Choose “Add to Home Screen”</p></li>
              <li><span>3</span><p>Tap “Add” to finish</p></li>
            </ol>

            <p className="hm-install-note">
              <Smartphone size={17} aria-hidden="true" />
              Hamboi will appear on your home screen
            </p>

            <button className="hm-button" onClick={() => setShowIOSInstructions(false)}>
              Done
            </button>
          </section>
        </div>
      )}
    </>
  )
}
