"use client"

import { useState } from "react"
import { Book, ExternalLink, ChevronLeft, ChevronRight, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

import { readingResources as books } from "@/lib/book-content"

export function BooksSection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const booksPerPage = 3

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + booksPerPage >= books.length ? 0 : prev + booksPerPage))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev - booksPerPage < 0 ? Math.floor((books.length - 1) / booksPerPage) * booksPerPage : prev - booksPerPage,
    )
  }

  const visibleBooks = books.slice(currentIndex, currentIndex + booksPerPage)

  return (
    <section id="reading" className="py-20 px-4 bg-gradient-to-b from-hamboi-dark-bg via-[#1a1a3e] to-hamboi-dark-bg">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-hamboi-purple/20 border border-hamboi-purple/50 text-hamboi-green px-4 py-2 rounded-full text-sm font-bold mb-6">
            <Book className="w-4 h-4" />
            Recommended Reading
          </div>
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6 leading-tight">
            Mental Health Reading Library
          </h2>
          <p className="text-hamboi-text-muted text-lg max-w-2xl mx-auto leading-relaxed">
            Explore free resources from trusted organisations and verified books from authors and publishers. Books may require purchase; free guides are clearly labelled.
          </p>
        </div>

        <div className="relative">
          {/* Navigation buttons */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 hidden md:block">
            <Button
              variant="outline"
              size="icon"
              onClick={prevSlide}
              aria-label="Previous recommendations"
              className="rounded-full shadow-lg bg-hamboi-dark-card border-hamboi-purple/40 text-hamboi-green hover:bg-hamboi-purple/20"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 hidden md:block">
            <Button
              variant="outline"
              size="icon"
              onClick={nextSlide}
              aria-label="Next recommendations"
              className="rounded-full shadow-lg bg-hamboi-dark-card border-hamboi-purple/40 text-hamboi-green hover:bg-hamboi-purple/20"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          {/* Books grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {visibleBooks.map((book) => (
              <Card
                key={book.title}
                className="group overflow-hidden border-2 border-hamboi-purple/40 shadow-lg hover:shadow-2xl hover:shadow-hamboi-purple/30 transition-all duration-300 hover:-translate-y-2 hover:border-hamboi-purple/70 bg-hamboi-dark-card"
              >
                <div className={`h-3 bg-gradient-to-r ${book.color}`} />
                <CardContent className="p-6">
                  <Badge variant="secondary" className="mb-3 text-xs bg-hamboi-purple/20 text-hamboi-green border border-hamboi-purple/50">
                    {book.category}
                  </Badge>
                  <h3 className="font-bold text-lg text-white mb-1 group-hover:text-hamboi-green transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-sm text-hamboi-green font-bold mb-1">by {book.author}</p>
                  <p className="text-xs text-hamboi-text-muted mb-3">{book.kind === "guide" ? "Free public resource" : "Published book · may require purchase"}</p>
                  <p className="text-sm text-hamboi-text-muted mb-4 line-clamp-3">{book.description}</p>
                  <div className="flex items-center justify-between">
                    <Link href={`/read/${book.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-hamboi-green underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hamboi-green">
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      View details
                    </Link>
                    <a href={book.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-hamboi-green underline-offset-4 hover:underline">
                      {book.kind === "guide" ? "Read free" : "Official source"} <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Mobile navigation */}
          <div className="flex justify-center gap-4 mt-6 md:hidden">
            <Button variant="outline" size="sm" onClick={prevSlide}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous
            </Button>
            <Button variant="outline" size="sm" onClick={nextSlide}>
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>

        {/* Pagination dots */}
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: Math.ceil(books.length / booksPerPage) }).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i * booksPerPage)}
              aria-label={`Show recommendations page ${i + 1}`}
              aria-current={Math.floor(currentIndex / booksPerPage) === i ? "page" : undefined}
              className={`w-2 h-2 rounded-full transition-all ${
                Math.floor(currentIndex / booksPerPage) === i
                  ? "bg-purple-600 w-6"
                  : "bg-purple-200 hover:bg-purple-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
