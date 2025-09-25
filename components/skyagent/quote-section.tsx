"use client"

import React from "react"

export function QuoteSection() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <blockquote className="text-2xl md:text-3xl font-light leading-relaxed text-muted-foreground">
            "SkyAgent has transformed our daily operations. Tasks that once consumed hours now complete in moments, freeing our team to focus on creativity and strategic growth."
          </blockquote>
          <div className="mt-6">
            <cite className="not-italic">
              <p className="font-semibold text-foreground">Alex Johnson</p>
              <p className="text-sm text-muted-foreground">CTO at Innovatech</p>
            </cite>
          </div>
        </div>
      </div>
    </section>
  )
}