"use client"

import React from "react"
import { Upload, MessageSquare, Cpu, Download, ArrowDown } from "lucide-react"

const steps = [
  {
    title: "Upload Your CSV",
    description: "Import any dataset with missing or incomplete fields. Support for files up to 100MB with millions of rows.",
    icon: Upload,
    example: "companies.csv with 10,000 rows",
    color: "from-muted to-muted/50"
  },
  {
    title: "Describe What You Need",
    description: "Use natural language to specify what data to add. No complex queries or technical knowledge required.",
    icon: MessageSquare,
    example: '"Find the industry, employee count, and website for each company"',
    color: "from-muted to-muted/50"
  },
  {
    title: "AI Enriches Your Data",
    description: "Multiple AI models work together to find, validate, and structure the information you need.",
    icon: Cpu,
    example: "Processing... 9,847 of 10,000 complete",
    color: "from-muted to-muted/50"
  },
  {
    title: "Export Enhanced Dataset",
    description: "Download your complete dataset with all new fields added, ready for analysis or integration.",
    icon: Download,
    example: "companies_enriched.csv - 100% complete",
    color: "from-muted to-muted/50"
  }
]

export function WorkflowSteps() {
  return (
    <section id="how-it-works" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Simple. Fast. Accurate.
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Transform incomplete data into actionable insights in four steps
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connection Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full h-16 flex flex-col items-center justify-center">
                  <ArrowDown className="h-6 w-6 text-muted-foreground/50" />
                </div>
              )}

              {/* Step Card */}
              <div className={`relative mb-16`}>
                <div className="bg-background rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                  <div className="grid md:grid-cols-2">
                    {/* Content */}
                    <div className={`p-8 flex flex-col justify-center ${index % 2 === 1 ? 'md:order-2' : ''}`}>
                      <div className="flex items-center gap-4 mb-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary">
                          <step.icon className="h-6 w-6" />
                        </div>
                        <div className="text-sm font-medium text-muted-foreground">
                          Step {index + 1}
                        </div>
                      </div>

                      <h3 className="text-2xl font-semibold mb-3">
                        {step.title}
                      </h3>

                      <p className="text-muted-foreground mb-4">
                        {step.description}
                      </p>

                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-sm font-mono text-muted-foreground">
                          Example: {step.example}
                        </p>
                      </div>
                    </div>

                    {/* Visual */}
                    <div className={`relative h-64 md:h-auto bg-gradient-to-br ${step.color} ${index % 2 === 1 ? 'md:order-1' : ''}`}>
                      <div className="absolute inset-0 flex items-center justify-center p-8">
                        {/* Step-specific visual */}
                        {index === 0 && (
                          <div className="text-center">
                            <div className="w-32 h-40 mx-auto bg-background/10 backdrop-blur-sm rounded-lg flex items-center justify-center">
                              <Upload className="h-12 w-12 text-foreground/20" />
                            </div>
                            <p className="mt-2 text-xs text-foreground/40">Drag & Drop</p>
                          </div>
                        )}
                        {index === 1 && (
                          <div className="w-full max-w-xs p-4 bg-background/10 backdrop-blur-sm rounded-lg">
                            <p className="text-sm text-foreground/60 italic">
                              "Add industry classification, company size, and founding year to all rows"
                            </p>
                          </div>
                        )}
                        {index === 2 && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-2 bg-background/20 rounded-full overflow-hidden">
                                <div className="w-20 h-full bg-green-500/50" />
                              </div>
                              <span className="text-xs text-foreground/40">95%</span>
                            </div>
                            <p className="text-xs text-foreground/40">Processing...</p>
                          </div>
                        )}
                        {index === 3 && (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-20 bg-background/10 backdrop-blur-sm rounded flex items-center justify-center">
                              <Download className="h-8 w-8 text-foreground/20" />
                            </div>
                            <div className="text-xs text-foreground/40">
                              <p>enriched.csv</p>
                              <p>247 KB</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}