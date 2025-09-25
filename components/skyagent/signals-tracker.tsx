"use client"

import React from "react"
import { TrendingUp, AlertCircle, Briefcase, Zap, Target, Users } from "lucide-react"

const signals = [
  {
    type: "Founder Signal",
    icon: Users,
    description: "Ex-Atlassian + UNSW alum quietly launches → flagged for outreach"
  },
  {
    type: "Traction Signal",
    icon: TrendingUp,
    description: "3× web traffic + sales hires → prioritised pre-media coverage"
  },
  {
    type: "Risk Signal",
    icon: AlertCircle,
    description: "Single employee modest sentiment → IC down-weighted"
  },
  {
    type: "Portfolio Signal",
    icon: Briefcase,
    description: "Competitor scaling in SF → flagged for founder for GTM shift"
  }
]

export function SignalsTracker() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-sm border rounded-full bg-muted/50">
              <Zap className="h-4 w-4" />
              <span>Real-Time Intelligence</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Intelligent Signals That Drive Action
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our AI continuously monitors thousands of data points to surface critical investment signals
            </p>
          </div>

          {/* Signals Grid */}
          <div className="grid md:grid-cols-2 gap-4 mb-12">
            {signals.map((signal, index) => {
              const Icon = signal.icon
              return (
                <div key={index} className="bg-background rounded-lg border overflow-hidden hover:shadow-lg transition-all duration-300">
                  <div className="px-4 py-3 bg-muted/50 border-b">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5" />
                      <span className="font-semibold text-sm">
                        {signal.type}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {signal.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Key Features */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="text-center">
              <Target className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Proactive Alerts</h3>
              <p className="text-sm text-muted-foreground">
                Get notified before opportunities become obvious
              </p>
            </div>

            <div className="text-center">
              <Zap className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Real-Time Updates</h3>
              <p className="text-sm text-muted-foreground">
                Signals refresh continuously as new data arrives
              </p>
            </div>

            <div className="text-center">
              <Users className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Actionable Insights</h3>
              <p className="text-sm text-muted-foreground">
                Each signal includes recommended next steps
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <p className="text-lg text-muted-foreground mb-6">
              Stop missing opportunities. Let AI surface what matters.
            </p>
            <button className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity">
              See Live Signals Demo →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}