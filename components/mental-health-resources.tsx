"use client"

import { AlertTriangle, ArrowRight, Clock, Phone } from "lucide-react"
import Link from "next/link"
import { nigerianMentalHealthResources } from "@/lib/data/nigerian-mental-health-resources"
import { useState } from "react"

export function MentalHealthResources() {
  const [filter, setFilter] = useState<"all" | "crisis" | "counseling">("all")
  const filteredResources =
    filter === "all" ? nigerianMentalHealthResources : nigerianMentalHealthResources.filter((resource) => resource.type === filter)

  const filters = [
    { value: "all" as const, label: "All resources" },
    { value: "crisis" as const, label: "Crisis lines" },
    { value: "counseling" as const, label: "Counseling" },
  ]

  return (
    <section className="hm-section hm-resource-section" aria-labelledby="resource-heading">
      <div className="hm-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Help beyond the app</p>
          <div className="hm-section-copy">
            <h2 className="hm-section-title" id="resource-heading">Mental health contacts in Nigeria</h2>
            <p className="hm-section-description">
              Phone numbers and contacts for crisis support and counseling services.
            </p>
          </div>
        </div>

        <div className="hm-resource-filters" role="group" aria-label="Filter support contacts">
          {filters.map((item) => (
            <button
              key={item.value}
              className={filter === item.value ? "hm-resource-filter is-active" : "hm-resource-filter"}
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="hm-resource-grid">
          {filteredResources.map((resource, index) => (
            <article className="hm-resource-card" key={resource.name + index}>
              <div className="hm-resource-heading">
                <div>
                  <h3>{resource.name}</h3>
                  <p>{resource.description}</p>
                </div>
                <span className="hm-resource-icon" aria-hidden="true">
                  <Phone size={18} strokeWidth={1.6} />
                </span>
              </div>

              <p className="hm-resource-availability">
                <Clock size={15} strokeWidth={1.6} aria-hidden="true" />
                {resource.availability}
              </p>

              <div className="hm-resource-numbers">
                {resource.phone.map((number, numberIndex) => (
                  <a
                    key={number + numberIndex}
                    href={"tel:" + number.replace(/\s/g, "")}
                    aria-label={"Call " + resource.name + " at " + number}
                  >
                    <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
                    <span>{number}</span>
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="hm-resource-all">
          <Link className="hm-button hm-button--secondary" href="/resources">
            Browse all support contacts
            <ArrowRight size={17} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </div>

        <aside className="hm-emergency-note">
          <AlertTriangle size={19} strokeWidth={1.6} aria-hidden="true" />
          <div>
            <h3>In an immediate emergency</h3>
            <p>
              If you or someone else may be in immediate danger, call <a href="tel:112">112</a> or
              {" "}<a href="tel:767">767</a> in Lagos.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
