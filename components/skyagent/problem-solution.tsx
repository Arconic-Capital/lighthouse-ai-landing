"use client"

import React from "react"
import { X, Check, TrendingDown, TrendingUp, Clock, DollarSign, AlertCircle, Zap } from "lucide-react"

export function ProblemSolutionSection() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              The Hidden Cost of Incomplete Data
            </h2>
            <p className="text-xl text-muted-foreground">
              Every missing field is a missed opportunity
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Current Reality */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-500" />
                Your Current Reality
              </h3>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-red-200 dark:border-red-900/50">
                  <X className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">60% incomplete data</div>
                    <div className="text-sm text-muted-foreground">Missing critical fields across your datasets</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-red-200 dark:border-red-900/50">
                  <Clock className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">40+ hours per week</div>
                    <div className="text-sm text-muted-foreground">Team time spent on manual data research</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-red-200 dark:border-red-900/50">
                  <DollarSign className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">$200/hour for contractors</div>
                    <div className="text-sm text-muted-foreground">Expensive VAs and data entry services</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-red-200 dark:border-red-900/50">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">23% error rate</div>
                    <div className="text-sm text-muted-foreground">Manual research leads to inconsistent data</div>
                  </div>
                </div>
              </div>
            </div>

            {/* With Lighthouse AI */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                With Lighthouse AI
              </h3>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-green-200 dark:border-green-900/50">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">95% complete profiles</div>
                    <div className="text-sm text-muted-foreground">AI fills every possible field automatically</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-green-200 dark:border-green-900/50">
                  <Zap className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">Minutes not weeks</div>
                    <div className="text-sm text-muted-foreground">Process 10,000 rows in under an hour</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-green-200 dark:border-green-900/50">
                  <DollarSign className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">$0.03 per enrichment</div>
                    <div className="text-sm text-muted-foreground">90% cost reduction vs manual methods</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-background rounded-lg border border-green-200 dark:border-green-900/50">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">AI-verified accuracy</div>
                    <div className="text-sm text-muted-foreground">Consistent, structured data every time</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ROI Calculator Teaser */}
          <div className="mt-12 p-6 bg-background rounded-lg border text-center">
            <p className="text-2xl font-semibold mb-2">
              Save <span className="text-green-600">$18,000+</span> per month
            </p>
            <p className="text-muted-foreground mb-4">
              Based on average enterprise data completion needs
            </p>
            <Button variant="outline" className="rounded-full">
              Calculate Your ROI →
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

import { Button } from "@/components/ui/button"