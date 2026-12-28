import { SITE_URL } from "@/lib/site-url"

export const metadata = { title: "Volunteer | Hamboi Mindcare", alternates: { canonical: `${SITE_URL}/careers` } }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
