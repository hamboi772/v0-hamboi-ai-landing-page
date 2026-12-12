
import type React from "react"
import type { Metadata, Viewport } from "next"
import { Cormorant_Garamond, DM_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ResizeObserverFix } from "@/components/resize-observer-fix"
import "./globals.css"

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
})

const interfaceFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  title: "Hamboi Mindcare - Mental health support for teens",
  description:
    "A place for African teenagers to check in, write, and talk through what is on their mind.",
  keywords: ["mental health", "teens", "anxiety", "stress", "emotional wellness", "Africa"],
  authors: [{ name: "Abdulhameed Abolarinwa Abiodun" }],
  manifest: "/manifest.json",
  openGraph: {
    title: "Hamboi Mindcare - Mental health support for teens",
    description: "A place for African teenagers to check in, write, and talk through what is on their mind.",
    type: "website",
    url: "https://hamboimindcare.site",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hamboi Mindcare - Mental health support for teens",
    description: "A place for African teenagers to check in, write, and talk through what is on their mind.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hamboi Mindcare",
  },
}

export const viewport: Viewport = {
  themeColor: "#06080F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Abdulhameed Abolarinwa Abiodun",
  alternateName: "Hamboi",
  jobTitle: "Founder",
  description: "Nigerian teenage founder of Hamboi MindCare.",
  url: "https://hamboimindcare.site",
  sameAs: ["https://www.linkedin.com/in/abiodun-hamboi-hameed"],
  worksFor: {
    "@type": "Organization",
    name: "Hamboi MindCare",
    url: "https://hamboimindcare.site",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Hamboi Mindcare" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body className={`${interfaceFont.variable} ${displayFont.variable} font-sans antialiased`}>
        <ResizeObserverFix />
        {children}
        <Analytics />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/service-worker.js')
                    .catch(function(err) {
                      console.log('Service Worker registration failed:', err);
                    });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}
