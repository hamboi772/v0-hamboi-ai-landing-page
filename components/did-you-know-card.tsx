"use client"

import { useState, useEffect } from "react"

import { mentalHealthFacts as facts } from "@/lib/data/mental-health-facts"

export default function DidYouKnowCard() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [paused, setPaused] = useState(false)

  const goToNext = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % facts.length)
      setIsAnimating(false)
    }, 300)
  }

  useEffect(() => {
    if (paused) return
    const interval = setInterval(goToNext, 12000)
    return () => clearInterval(interval)
  }, [isAnimating, paused])

  const current = facts[currentIndex]

  return (
    <div
      className="bg-[#06080F] border px-6 py-8 transition-all duration-300 font-sans"
      style={{ borderColor: "rgba(255, 255, 255, 0.07)" }}
      onMouseEnter={() => setPaused(true)}
    >
      {/* Label */}
      <div className="mb-6">
        <div
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: "#0CF2C8", paddingBottom: "8px", borderBottom: "1px solid rgba(12, 242, 200, 0.3)" }}
        >
          Did You Know
        </div>
      </div>

      {/* Fact and controls */}
      <div className="flex flex-col">
        {/* Fact */}
        <div
          className={`transition-all duration-300 mb-6 flex-grow ${
            isAnimating ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
          }`}
        >
          <p className="text-2xl font-serif font-bold leading-relaxed" style={{ color: "#F5F5F5" }}>
            {current.fact}
          </p>
          <a className="mt-3 inline-block text-xs font-medium underline" style={{ color: "#0CF2C8" }} href={current.url} target="_blank" rel="noopener noreferrer" onFocus={() => setPaused(true)}>{current.source}</a>
        </div>

        {/* Dot indicator and tap text */}
        <div className="flex flex-col gap-4">
          <div className="flex gap-1">
            {facts.map((_, i) => (
              <div
                key={i}
                className="transition-all duration-300"
                style={{
                  width: i === currentIndex ? "24px" : "6px",
                  height: "3px",
                  background: i === currentIndex ? "#F5F5F5" : "rgba(255, 255, 255, 0.2)",
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs">
            <button type="button" onClick={goToNext} className="font-semibold text-hamboi-green underline">Next fact</button>
            <button type="button" onClick={() => setPaused((value) => !value)} className="text-hamboi-text-muted underline">{paused ? "Resume rotation" : "Pause rotation"}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
