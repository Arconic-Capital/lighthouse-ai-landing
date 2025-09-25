"use client"

import React from "react"
import { HeroSection } from "@/components/skyagent/hero-section"
import { CompanyLogos } from "@/components/skyagent/company-logos"
import { WorkflowSteps } from "@/components/skyagent/workflow-steps"
import { Testimonials } from "@/components/skyagent/testimonials"
import { PricingSection } from "@/components/skyagent/pricing-section"
import { FAQSection } from "@/components/skyagent/faq-section"
import { TrustIndicators } from "@/components/skyagent/trust-indicators"
import { ProblemSolutionSection } from "@/components/skyagent/problem-solution"
import { UseCasesSection } from "@/components/skyagent/use-cases"
import { Navigation } from "@/components/skyagent/navigation"
import { Footer } from "@/components/skyagent/footer"

export default function SkyAgentPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <HeroSection />
        <CompanyLogos />
        <ProblemSolutionSection />
        <WorkflowSteps />
        <UseCasesSection />
        <Testimonials />
        <PricingSection />
        <TrustIndicators />
        <FAQSection />
      </main>
      <Footer />
    </div>
  )
}