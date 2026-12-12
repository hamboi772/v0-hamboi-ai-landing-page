import { ExternalLink, Heart, Phone } from "lucide-react"
import Link from "next/link"

const crisisResources = [
  { name: "MANI Nigeria", description: "0809 111 6264", href: "tel:08091116264" },
  { name: "988 Lifeline", description: "Call or text 988", href: "tel:988" },
  { name: "Crisis Text Line", description: "Text HOME to 741741", href: "sms:741741" },
]

const footerLinks = {
  product: [
    { name: "Features", href: "/#features" },
    { name: "How it works", href: "/#how-it-works" },
    { name: "Resources hub", href: "/resources" },
    { name: "Our story", href: "/#our-story" },
    { name: "Explore the app", href: "/features" },
  ],
  company: [
    { name: "About Hamboi", href: "/about" },
    { name: "Our founders", href: "/about/founders" },
    { name: "Founder story", href: "/about/article" },
    { name: "Volunteer", href: "/careers" },
    { name: "Student articles", href: "/articles" },
    { name: "Contact", href: "/contact" },
    { name: "Donate", href: "/donate" },
  ],
  legal: [
    { name: "Privacy policy", href: "/privacy" },
    { name: "Terms of service", href: "/terms" },
    { name: "Cookie policy", href: "/cookies" },
    { name: "COPPA information", href: "/coppa" },
  ],
}

export function Footer() {
  return (
    <footer className="hm-footer">
      <div className="hm-footer-crisis">
        <div className="hm-container hm-crisis-inner">
          <div className="hm-crisis-links">
            <span className="hm-crisis-label"><Phone size={16} aria-hidden="true" /> Crisis support</span>
            {crisisResources.map((resource) => (
              <a key={resource.name} href={resource.href}>
                <strong>{resource.name}</strong>: {resource.description}
              </a>
            ))}
          </div>
          <Link href="/resources" aria-label="Browse all support resources">
            All resources <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="hm-container" style={{ paddingBlock: 48 }}>
        <div className="hm-footer-grid">
          <div className="hm-footer-brand">
            <Link href="/" className="hm-brand">
              <span className="hm-brand-mark" aria-hidden="true"><Heart size={17} strokeWidth={1.7} /></span>
              <span className="hm-brand-name">Hamboi Mindcare</span>
            </Link>
            <p className="hm-footer-brand-copy">
              A place for teenagers to check in, write, and find a starting point for support.
            </p>
          </div>

          <div>
            <h3>Product</h3>
            <ul>
              {footerLinks.product.map((link) => (
                <li key={link.name}><Link href={link.href}>{link.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3>About</h3>
            <ul>
              {footerLinks.company.map((link) => (
                <li key={link.name}><Link href={link.href}>{link.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Information</h3>
            <ul>
              {footerLinks.legal.map((link) => (
                <li key={link.name}><Link href={link.href}>{link.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hm-footer-meta">
          <p>© {new Date().getFullYear()} Hamboi Mindcare. All rights reserved.</p>
          <p>Hamboi is a support tool, not a replacement for professional mental health care.</p>
        </div>
      </div>
    </footer>
  )
}
