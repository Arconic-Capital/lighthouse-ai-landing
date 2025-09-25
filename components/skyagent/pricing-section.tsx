"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Test with your own data",
    features: [
      "100 rows per month",
      "Basic data enrichment",
      "5 AI requests per day",
      "CSV upload up to 1MB",
      "Community support"
    ],
    cta: "Start Free",
    popular: false
  },
  {
    name: "Professional",
    price: "$299",
    period: "per month",
    description: "For growing teams",
    features: [
      "10,000 rows per month",
      "All enrichment types",
      "Unlimited AI requests",
      "API access",
      "Priority processing",
      "Email support",
      "Data validation"
    ],
    cta: "Start 14-Day Trial",
    popular: true
  },
  {
    name: "Business",
    price: "$999",
    period: "per month",
    description: "For data-driven companies",
    features: [
      "50,000 rows per month",
      "Advanced AI models",
      "Bulk processing",
      "Custom integrations",
      "Dedicated success manager",
      "99.9% uptime SLA",
      "Phone & chat support"
    ],
    cta: "Start 14-Day Trial",
    popular: false
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Unlimited scale",
    features: [
      "Unlimited rows",
      "Custom AI training",
      "On-premise deployment",
      "SSO & advanced security",
      "Custom data sources",
      "24/7 dedicated support",
      "Professional services"
    ],
    cta: "Contact Sales",
    popular: false
  }
]

export function PricingSection() {
  return (
    <section id="pricing" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Pay Only for What You Enrich
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Transparent pricing based on rows processed. No hidden fees.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative ${
                plan.popular ? "border-2 border-foreground" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="px-3 py-1">
                    Popular
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.period && plan.period !== "forever" && (
                    <span className="text-muted-foreground ml-1">/{plan.period}</span>
                  )}
                  {plan.period === "forever" && (
                    <span className="text-muted-foreground ml-1">/forever</span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                <ul className="space-y-2">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full rounded-full"
                  variant={plan.popular ? "default" : "outline"}
                >
                  {plan.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}