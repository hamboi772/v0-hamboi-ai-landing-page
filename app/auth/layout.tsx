import type { Metadata } from "next"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  title: "Account access | Hamboi MindCare",
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children
}
