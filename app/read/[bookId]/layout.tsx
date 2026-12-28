import { notFound } from "next/navigation"
import { getReadingResource, readingResources } from "@/lib/book-content"

type Params = { bookId: string }

export function generateStaticParams() {
  return readingResources.map(({ id }) => ({ bookId: id }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { bookId } = await params
  const resource = getReadingResource(bookId)
  if (!resource) notFound()
  return {
    title: `${resource.title} | Hamboi Mindcare Reading Library`,
    description: resource.description,
  }
}

export default function ReaderLayout({ children }: { children: React.ReactNode }) {
  return children
}
