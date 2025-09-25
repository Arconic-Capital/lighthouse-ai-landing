"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, Upload, Database, CheckCircle } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Subtle Radial Gradient Background */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: 'radial-gradient(125% 125% at 50% 10%, hsl(var(--background)) 40%, hsl(var(--muted)) 100%)'
        }}
      />

      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {/* Main Content */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-sm border rounded-full bg-muted/50">
              <Database className="h-4 w-4" />
              <span>AI-Powered Data Enhancement</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-medium mb-6 leading-tight tracking-tight text-balance">
              Complete Any Dataset
              <br />
              <span className="text-muted-foreground">with AI</span>
            </h1>

            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Transform incomplete CSVs into comprehensive datasets using natural language prompts.
              Fill gaps, validate data, and generate insights across millions of rows.
            </p>

            {/* Value Props */}
            <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Process 10,000+ rows simultaneously</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Natural language interface</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Multiple AI models</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center justify-center gap-4">
              <Button
                size="lg"
                className="rounded-full px-6"
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Your CSV
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-6"
              >
                View Use Cases
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Product Preview Section */}
          <div className="relative mx-auto max-w-4xl">
            <div className="relative rounded-xl overflow-hidden bg-background border shadow-2xl">
              <div className="bg-muted/50 border-b px-6 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <span className="ml-4 text-sm text-muted-foreground">lighthouse-ai.csv</span>
                </div>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  {/* Before/After Preview */}
                  <div className="text-sm font-medium text-muted-foreground mb-2">Before Enhancement:</div>
                  <div className="grid grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg font-mono text-sm">
                    <div>Company</div>
                    <div>Industry</div>
                    <div>Size</div>
                    <div>Description</div>
                    <div>Acme Corp</div>
                    <div className="text-muted-foreground">—</div>
                    <div className="text-muted-foreground">—</div>
                    <div className="text-muted-foreground">—</div>
                    <div>TechStart</div>
                    <div className="text-muted-foreground">—</div>
                    <div className="text-muted-foreground">—</div>
                    <div className="text-muted-foreground">—</div>
                  </div>

                  <div className="text-sm font-medium text-muted-foreground mb-2">After AI Enhancement:</div>
                  <div className="grid grid-cols-4 gap-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg font-mono text-sm">
                    <div>Company</div>
                    <div>Industry</div>
                    <div>Size</div>
                    <div>Description</div>
                    <div>Acme Corp</div>
                    <div className="text-green-600">Manufacturing</div>
                    <div className="text-green-600">500-1000</div>
                    <div className="text-green-600">Leading provider of...</div>
                    <div>TechStart</div>
                    <div className="text-green-600">Software</div>
                    <div className="text-green-600">10-50</div>
                    <div className="text-green-600">Innovative SaaS platform...</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}