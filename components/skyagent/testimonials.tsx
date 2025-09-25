"use client"

import React, { useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const testimonials = [
  {
    name: "Alex Thompson",
    role: "Head of Sales, TechCorp",
    content: "Enriched our entire CRM database of 50,000 contacts in just 2 hours. The accuracy and depth of data is remarkable.",
    avatar: "AT"
  },
  {
    name: "Sarah Martinez",
    role: "Data Analyst, E-Commerce Plus",
    content: "We completed product catalogs that would have taken 6 months of manual work in just 3 days with Lighthouse AI.",
    avatar: "SM"
  },
  {
    name: "Michael Chen",
    role: "VP Operations, MarketLeaders",
    content: "Saved over $200,000 annually on data enrichment services. The ROI was immediate and substantial.",
    avatar: "MC"
  },
  {
    name: "Jennifer Davis",
    role: "CMO, GrowthMetrics",
    content: "Finally have complete customer profiles for personalization. Our conversion rates increased by 40%.",
    avatar: "JD"
  },
  {
    name: "Robert Kim",
    role: "Director of BI, FinanceHub",
    content: "Processes millions of rows without breaking a sweat. It's like having 100 data analysts working 24/7.",
    avatar: "RK"
  },
  {
    name: "Lisa Foster",
    role: "CEO, DataDriven Inc",
    content: "The natural language interface means anyone on our team can enrich data - no technical skills needed.",
    avatar: "LF"
  }
]

export function Testimonials() {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scrollContainer = scrollRef.current
    if (!scrollContainer) return

    const scrollHeight = scrollContainer.scrollHeight
    const clientHeight = scrollContainer.clientHeight

    const scroll = () => {
      if (scrollContainer.scrollTop >= scrollHeight / 2) {
        scrollContainer.scrollTop = 0
      } else {
        scrollContainer.scrollTop += 1
      }
    }

    const intervalId = setInterval(scroll, 30)

    const handleMouseEnter = () => clearInterval(intervalId)
    const handleMouseLeave = () => {
      intervalId && clearInterval(intervalId)
      setInterval(scroll, 30)
    }

    scrollContainer.addEventListener("mouseenter", handleMouseEnter)
    scrollContainer.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      clearInterval(intervalId)
      scrollContainer.removeEventListener("mouseenter", handleMouseEnter)
      scrollContainer.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [])

  return (
    <section id="testimonials" className="py-20 bg-secondary/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted by Data-Driven Teams
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See how companies transform incomplete data into competitive advantage
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative h-[500px] overflow-hidden">
            {/* Gradient Overlays */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />

            {/* Scrolling Container */}
            <div
              ref={scrollRef}
              className="h-full overflow-hidden"
              style={{ scrollBehavior: "smooth" }}
            >
              <div className="space-y-4 py-16">
                {[...testimonials, ...testimonials].map((testimonial, index) => (
                  <Card
                    key={index}
                    className="mx-auto max-w-2xl bg-background/50 backdrop-blur border-muted"
                  >
                    <CardContent className="p-6">
                      <p className="text-muted-foreground mb-4 italic">
                        "{testimonial.content}"
                      </p>

                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-secondary text-xs">
                            {testimonial.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{testimonial.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {testimonial.role}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}