"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, ShoppingCart, Users, FileText, BarChart3, Globe } from "lucide-react"

const useCases = [
  {
    icon: Building2,
    title: "Sales & CRM Data",
    input: "Company names",
    output: "Industry, size, revenue, decision makers, tech stack",
    value: "3x more qualified meetings",
    description: "Enrich your CRM with comprehensive company profiles"
  },
  {
    icon: ShoppingCart,
    title: "E-commerce Catalogs",
    input: "Product names/SKUs",
    output: "Descriptions, categories, keywords, specifications",
    value: "80% faster product launches",
    description: "Generate complete product data from basic information"
  },
  {
    icon: Users,
    title: "Customer Profiles",
    input: "Email or name",
    output: "Demographics, preferences, social profiles, interests",
    value: "2x personalization accuracy",
    description: "Build 360° customer views for better targeting"
  },
  {
    icon: FileText,
    title: "Content Generation",
    input: "Topics or titles",
    output: "SEO descriptions, meta tags, summaries, keywords",
    value: "10x content production",
    description: "Scale content creation with AI-powered generation"
  },
  {
    icon: BarChart3,
    title: "Market Research",
    input: "Company lists",
    output: "Market position, competitors, funding, growth signals",
    value: "90% research time saved",
    description: "Analyze entire markets in hours instead of months"
  },
  {
    icon: Globe,
    title: "Location Data",
    input: "Addresses",
    output: "Coordinates, demographics, nearby businesses, foot traffic",
    value: "Better location intelligence",
    description: "Enhance location data for site selection and analysis"
  }
]

export function UseCasesSection() {
  return (
    <section id="use-cases" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Built for Every Data Challenge
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From sales enrichment to catalog management, Lighthouse AI handles any data completion task
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {useCases.map((useCase, index) => {
            const Icon = useCase.icon

            return (
              <Card key={index} className="hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-secondary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{useCase.title}</CardTitle>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {useCase.description}
                  </p>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-muted-foreground">Input:</span>
                      <span>{useCase.input}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-muted-foreground">Output:</span>
                      <span>{useCase.output}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-sm font-medium text-green-600">
                      {useCase.value}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">
            Have a unique use case? Our AI adapts to any data enrichment need.
          </p>
          <Button variant="outline" className="rounded-full">
            Talk to Our Team →
          </Button>
        </div>
      </div>
    </section>
  )
}

import { Button } from "@/components/ui/button"