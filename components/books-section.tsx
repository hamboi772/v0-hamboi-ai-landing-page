"use client"

import { useState } from "react"
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

const books = [
  {
    id: "the-happiness-trap",
    title: "The Happiness Trap",
    author: "Russ Harris",
    description:
      "Stop struggling and start living. Learn how to handle painful thoughts and feelings effectively using Acceptance and Commitment Therapy.",
    category: "Anxiety & Stress",
    link: "https://www.amazon.com/Happiness-Trap-Struggling-Start-Living/dp/1590305841",
  },
  {
    id: "feeling-good",
    title: "Feeling Good: The New Mood Therapy",
    author: "David D. Burns",
    description:
      "The clinically proven drug-free treatment for depression. Over 5 million copies sold, this book teaches you how to defeat sadness and develop a positive outlook.",
    category: "Depression",
    link: "https://www.amazon.com/Feeling-Good-New-Mood-Therapy/dp/0380810336",
  },
  {
    id: "healing-the-african-mind",
    title: "Healing the African Mind",
    author: "Dr. Maymunah Kadiri",
    description:
      "Understanding mental health in the Nigerian context. Breaking stigma and bridging traditional beliefs with modern mental health understanding.",
    category: "Nigerian Mental Health",
    link: "#",
  },
  {
    id: "the-naija-mind",
    title: "The Naija Mind: Thriving Beyond Stress",
    author: "Dr. Femi Olugbile",
    description:
      "Practical strategies for managing stress, family expectations, and economic pressure in Nigeria. Learn to thrive, not just survive.",
    category: "Stress Management",
    link: "#",
  },
  {
    id: "mental-wellness-for-african-youth",
    title: "Mental Wellness for African Youth",
    author: "Dr. Chioma Nwosu",
    description:
      "For young Africans navigating social media pressure, academic stress, and identity. Your feelings are valid, and help is available.",
    category: "Youth & Identity",
    link: "#",
  },
  {
    id: "mindful-living-in-lagos",
    title: "Mindful Living in Lagos",
    author: "Adaeze Chukwuemeka",
    description:
      "Finding peace in Nigeria's busiest city. Practical mindfulness techniques for Lagos traffic, work stress, and daily hustle.",
    category: "Mindfulness & Urban Life",
    link: "#",
  },
  {
    id: "overcoming-trauma-the-african-way",
    title: "Overcoming Trauma: The African Way",
    author: "Prof. Bola Ola",
    description:
      "Healing from personal and collective trauma. Combining traditional African wisdom with modern trauma therapy for lasting recovery.",
    category: "Trauma & Healing",
    link: "#",
  },
  {
    id: "the-anxiety-and-phobia-workbook",
    title: "The Anxiety and Phobia Workbook",
    author: "Edmund J. Bourne",
    description:
      "The definitive resource for anyone struggling with anxiety. Practical exercises, relaxation techniques, and coping strategies that really work.",
    category: "Anxiety",
    link: "https://www.amazon.com/Anxiety-Phobia-Workbook-Edmund-Bourne/dp/1626252157",
  },
  
  {
    id: "mindfulness-for-beginners",
    title: "Mindfulness for Beginners",
    author: "Jon Kabat-Zinn",
    description:
      "Reclaim the present moment and your life. Simple practices to help you reduce stress and cultivate peace in your daily life.",
    category: "Mindfulness",
    link: "https://www.amazon.com/Mindfulness-Beginners-Reclaiming-Present-Moment/dp/1622036670",
  },
  {
    id: "self-compassion",
    title: "Self-Compassion",
    author: "Kristin Neff",
    description:
      "Learn to treat yourself with the same kindness you'd offer a good friend. Transform your relationship with yourself.",
    category: "Self-Care",
    link: "https://www.amazon.com/Self-Compassion-Proven-Power-Being-Yourself/dp/0061733520",
  },
]

export function BooksSection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const booksPerPage = 3

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + booksPerPage >= books.length ? 0 : prev + booksPerPage))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev - booksPerPage < 0 ? Math.max(0, books.length - booksPerPage) : prev - booksPerPage,
    )
  }

  const visibleBooks = books.slice(currentIndex, currentIndex + booksPerPage)

  return (
    <section id="reading" className="hm-section hm-reading-section">
      <div className="hm-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Reading room</p>
          <div className="hm-section-copy">
            <div className="hm-reading-heading-row">
              <div>
                <h2 className="hm-section-title">Books for finding a little perspective</h2>
                <p className="hm-section-description">
                  A few books from the Hamboi reading collection. Choose one to open its reading page.
                </p>
              </div>
              <div className="hm-reading-controls">
                <button className="hm-icon-button" onClick={prevSlide} aria-label="Previous reading picks">
                  <ChevronLeft size={19} aria-hidden="true" />
                </button>
                <button className="hm-icon-button" onClick={nextSlide} aria-label="Next reading picks">
                  <ChevronRight size={19} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="hm-book-grid">
          {visibleBooks.map((book, index) => (
            <article
              key={book.id}
              className={index === 0 ? "hm-book-card hm-book-card--featured" : "hm-book-card"}
            >
              <div className="hm-book-meta">
                <span>{book.category}</span>
                <span>{String(currentIndex + index + 1).padStart(2, "0")}</span>
              </div>
              <h3>{book.title}</h3>
              <p className="hm-book-author">by {book.author}</p>
              <p className="hm-book-description">{book.description}</p>
              <Link className="hm-book-link" href={"/read/" + book.id}>
                <BookOpen size={16} strokeWidth={1.6} aria-hidden="true" />
                Open reading page
              </Link>
            </article>
          ))}
        </div>

        <div className="hm-reading-pagination" aria-label="Reading list pages">
          {Array.from({ length: Math.ceil(books.length / booksPerPage) }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index * booksPerPage)}
              aria-label={"Show reading page " + (index + 1)}
              aria-current={Math.floor(currentIndex / booksPerPage) === index ? "page" : undefined}
              className={Math.floor(currentIndex / booksPerPage) === index ? "is-active" : ""}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
