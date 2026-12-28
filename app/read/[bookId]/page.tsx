import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, BookOpen, ExternalLink } from "lucide-react"
import { getReadingResource } from "@/lib/book-content"

export default async function ReadingDetailPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params
  const resource = getReadingResource(bookId)
  if (!resource) notFound()

  return (
    <main className="min-h-screen bg-gradient-to-b from-hamboi-dark-bg via-[#1a1a3e] to-hamboi-dark-bg text-white">
      <div className="max-w-3xl mx-auto px-5 py-12 md:py-20">
        <Link href="/#reading" className="inline-flex items-center gap-2 text-hamboi-green font-semibold underline-offset-4 hover:underline mb-8">
          <ArrowLeft className="w-5 h-5" aria-hidden="true" /> Back to the reading library
        </Link>
        <article className="rounded-3xl border border-hamboi-purple/40 bg-hamboi-dark-card overflow-hidden">
          <div className={`h-3 bg-gradient-to-r ${resource.color}`} />
          <div className="p-6 md:p-10 space-y-5">
            <BookOpen className="w-9 h-9 text-hamboi-green" aria-hidden="true" />
            <p className="text-sm font-semibold text-hamboi-green">{resource.category}</p>
            <h1 className="text-3xl md:text-5xl font-black leading-tight">{resource.title}</h1>
            <p className="font-bold text-hamboi-text-muted">{resource.author}</p>
            <p className="text-lg leading-relaxed text-hamboi-text-muted">{resource.description}</p>
            <div className="rounded-2xl border border-hamboi-purple/40 p-4 text-sm leading-relaxed">
              {resource.kind === "guide"
                ? "This is a free resource published by the organisation above. Use the link to read it on its official site."
                : "This is a book recommendation, not the book text or a clinical endorsement. Visit the author or publisher to see available editions and purchase or library options."}
            </div>
            <a href={resource.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-hamboi-green text-hamboi-dark-bg px-5 py-3 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              {resource.kind === "guide" ? "Read free on official site" : "Visit official author / publisher"}
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <p className="text-sm text-hamboi-text-muted">Hamboi provides educational resources, not medical advice. For additional support, explore our <Link href="/resources" className="underline text-hamboi-green">support directory</Link> or talk with a trusted adult or qualified professional.</p>
          </div>
        </article>
      </div>
    </main>
  )
}
