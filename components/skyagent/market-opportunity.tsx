"use client"

import React from "react"
import { TrendingUp, Target, Users, Rocket } from "lucide-react"

export function MarketOpportunity() {
  const funnelData = [
    {
      label: "All registered Australian Businesses",
      sublabel: "",
      value: "2m",
      width: "100%",
      color: "bg-blue-500/10 border-blue-500/20"
    },
    {
      label: "Industry and Size Filter",
      sublabel: "(i.e. Software, Fintech, Employees 1-50 size)",
      value: "20k",
      width: "80%",
      color: "bg-blue-500/15 border-blue-500/30"
    },
    {
      label: "Proprietary Machine learning models",
      sublabel: "(i.e. Aus $100m valuation companies)",
      value: "2k",
      width: "60%",
      color: "bg-blue-500/20 border-blue-500/40"
    },
    {
      label: "Arconic LLM based scoring and weights",
      sublabel: "",
      value: "1k",
      width: "40%",
      color: "bg-blue-500/25 border-blue-500/50"
    },
    {
      label: "Prioritised list of 'Startups'",
      sublabel: "",
      value: "200",
      width: "30%",
      color: "bg-blue-500/30 border-blue-500/60"
    }
  ]

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-sm border rounded-full bg-muted/50">
              <TrendingUp className="h-4 w-4" />
              <span>Market Opportunity</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              A Massive Untapped Market
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Every business has incomplete data. We're solving a universal problem.
            </p>
          </div>

          {/* Funnel Visualization */}
          <div className="relative max-w-3xl mx-auto">
            <div className="space-y-2">
              {funnelData.map((segment, index) => (
                <div key={index} className="relative">
                  <div
                    className={`relative mx-auto transition-all duration-300 hover:scale-[1.02] ${segment.color} border-2 rounded-lg p-6`}
                    style={{ width: segment.width }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-left">
                        <h3 className="font-semibold text-lg">{segment.label}</h3>
                        <p className="text-sm text-muted-foreground">{segment.sublabel}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{segment.value}</div>
                      </div>
                    </div>
                  </div>

                  {/* Connecting line */}
                  {index < funnelData.length - 1 && (
                    <div className="absolute left-1/2 transform -translate-x-1/2 w-px h-4 bg-border" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <div className="text-center p-6 bg-background rounded-lg border">
              <Target className="h-8 w-8 mx-auto mb-3 text-primary" />
              <div className="text-3xl font-bold mb-2">$10B+</div>
              <div className="text-sm text-muted-foreground">Annual spend on data enrichment</div>
            </div>

            <div className="text-center p-6 bg-background rounded-lg border">
              <Users className="h-8 w-8 mx-auto mb-3 text-primary" />
              <div className="text-3xl font-bold mb-2">87%</div>
              <div className="text-sm text-muted-foreground">Of companies struggle with data quality</div>
            </div>

            <div className="text-center p-6 bg-background rounded-lg border">
              <Rocket className="h-8 w-8 mx-auto mb-3 text-primary" />
              <div className="text-3xl font-bold mb-2">3x</div>
              <div className="text-sm text-muted-foreground">Faster than manual enrichment</div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center mt-12">
            <p className="text-lg text-muted-foreground mb-6">
              Join forward-thinking companies already transforming their data
            </p>
            <div className="flex items-center justify-center gap-4">
              <button className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity">
                Get Early Access
              </button>
              <button className="px-6 py-3 border rounded-full font-medium hover:bg-muted transition-colors">
                View Case Studies
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}