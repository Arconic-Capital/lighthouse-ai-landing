"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bot, Zap, Shield, Users, BarChart3, Workflow } from "lucide-react"

const features = [
  {
    icon: Bot,
    title: "AI-Powered Automation",
    description: "Leverage cutting-edge AI to automate repetitive tasks and streamline your workflow with intelligent decision-making.",
    size: "large"
  },
  {
    icon: Zap,
    title: "Real-time Processing",
    description: "Get instant results with our lightning-fast processing engine.",
    size: "small"
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-grade encryption and security protocols keep your data safe.",
    size: "small"
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Work seamlessly with your team members in real-time with shared workflows and instant updates.",
    size: "medium"
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Gain insights with comprehensive analytics and reporting.",
    size: "small"
  },
  {
    icon: Workflow,
    title: "Custom Workflows",
    description: "Build and customize workflows tailored to your specific needs.",
    size: "small"
  }
]

export function FeaturesGrid() {
  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Powerful Features for Modern Teams
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to automate your workflow and boost productivity
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr">
          {features.map((feature, index) => {
            const Icon = feature.icon
            const colSpan = feature.size === "large" ? "md:col-span-2" : feature.size === "medium" ? "lg:col-span-2" : ""
            const rowSpan = feature.size === "large" ? "lg:row-span-2" : ""

            return (
              <Card
                key={index}
                className={`group relative bg-background hover:shadow-lg transition-all duration-300 border-muted/50 ${colSpan} ${rowSpan}`}
              >
                <CardHeader>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>

                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}