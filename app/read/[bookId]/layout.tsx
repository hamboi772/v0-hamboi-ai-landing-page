import { notFound } from "next/navigation"
import { bookContents } from "@/lib/book-content"

type Params = { bookId: string }

export function generateStaticParams() {
  return Object.keys(bookContents).map((bookId) => ({ bookId }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { bookId } = await params
  if (!Object.prototype.hasOwnProperty.call(bookContents, bookId)) notFound()
  const book = bookContents[bookId]
  return {
    title: `${book.title} | Hamboi Mindcare`,
    description: `Explore ${book.title} by ${book.author} on Hamboi Mindcare. Start with “${book.chapters[0].title}”.`,
  }
}

export default function ReaderLayout({ children }: { children: React.ReactNode }) {
  return children
}
