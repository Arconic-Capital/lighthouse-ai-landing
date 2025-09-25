"use client"

import React from "react"
import { Database, Building2, Users, Package, TrendingUp, DollarSign, Target, GitBranch, Briefcase, BarChart, Rocket, Shield, Scale } from "lucide-react"

const dataCategories = [
  {
    icon: Building2,
    category: "1. Basic Company Info",
    fields: [
      { field: "Company Name", description: "Official name" },
      { field: "Website", description: "Link to company site" },
      { field: "Location", description: "HQ - City, Country" },
      { field: "Founding Year", description: "Year company was founded" },
      { field: "Founders", description: "Key founding team members" },
      { field: "# Employees", description: "Approximate size" },
      { field: "Contact Info", description: "Email / LinkedIn" }
    ]
  },
  {
    icon: TrendingUp,
    category: "2. Market Framing",
    fields: [
      { field: "Industry", description: "Primary vertical (e.g. Healthcare, Fintech)" },
      { field: "Sub-Industry", description: "More specific sub-vertical" },
      { field: "AI Disruption Propensity", description: "Degree to which industry is likely to be impacted by AI" },
      { field: "Market Size", description: "TAM / SAM / SOM estimates" }
    ]
  },
  {
    icon: Users,
    category: "3. Customer & Segmentation",
    fields: [
      { field: "Segment", description: "B2B / B2C / SMB / Enterprise" },
      { field: "Target Persona", description: "e.g. CFO, Operations lead, Developer" },
      { field: "Customer Profile", description: "Industry / department / buyer characteristics" },
      { field: "Sales Motion", description: "PLG / Direct / Channel / App store etc." },
      { field: "Sales Cycle Length", description: "Typical time to close" },
      { field: "Customer Validation", description: "Logos, case studies, ratings" },
      { field: "# of Customers", description: "Number of known or reported clients" }
    ]
  },
  {
    icon: Package,
    category: "4. Product",
    fields: [
      { field: "Product Name", description: "Main product(s) or feature set" },
      { field: "Description", description: "What does it do?" },
      { field: "Problem Solved", description: "Primary pain point it addresses" },
      { field: "Pain Intensity", description: "Severity / urgency of that problem" },
      { field: "Product Status", description: "Idea / Beta / GA / Scaling" },
      { field: "Horizontal or Vertical", description: "Is it general purpose or industry-specific?" },
      { field: "Stack Position", description: "Infra / API / Platform / Application" },
      { field: "Unique Features", description: "Key differentiators" },
      { field: "Adoption", description: "Usage metrics if available" }
    ]
  },
  {
    icon: Target,
    category: "5. Value Proposition",
    fields: [
      { field: "Value Proposition", description: "Clear articulation of benefits" },
      { field: "Moat", description: "Network, data, tech, distribution, etc." }
    ]
  },
  {
    icon: Briefcase,
    category: "6. Business Model",
    fields: [
      { field: "Model Type", description: "SaaS / Marketplace / Transactional / Services etc." },
      { field: "Revenue Model", description: "Subscription / Usage-based etc." },
      { field: "Pricing Strategy", description: "Freemium, Tiered, Custom enterprise" },
      { field: "Unit Economics", description: "CAC, LTV, Payback period" },
      { field: "Capital Intensity", description: "High fixed costs? Inventory? Ops-heavy?" }
    ]
  },
  {
    icon: Users,
    category: "7. Talent & Team",
    fields: [
      { field: "Team Depth", description: "Is domain expertise available/hard to hire?" },
      { field: "Key Team Members", description: "C-level and VPs" },
      { field: "Board Members", description: "Active board participants" },
      { field: "Advisors", description: "Notable or strategic" }
    ]
  },
  {
    icon: DollarSign,
    category: "8. Financials",
    fields: [
      { field: "Capital Raised", description: "Total capital raised" },
      { field: "Stage", description: "Seed / Series A / B etc." },
      { field: "Lead Investors", description: "Top investors by name" },
      { field: "Cap Table Summary", description: "If available" },
      { field: "Estimated Revenue", description: "Current or projected" },
      { field: "Burn Rate", description: "Monthly net burn" },
      { field: "Runway", description: "Months of capital left" }
    ]
  },
  {
    icon: GitBranch,
    category: "9. Competitive Landscape",
    fields: [
      { field: "Competitors", description: "Notable direct or adjacent players" },
      { field: "Comparable Companies", description: "For valuation, model, or product comp" },
      { field: "Industry Multiples", description: "EV / Revenue or EBITDA etc." },
      { field: "Market Fragmentation", description: "Are incumbents fragmented or entrenched?" }
    ]
  },
  {
    icon: Rocket,
    category: "10. GTM & Execution",
    fields: [
      { field: "Go-to-Market Strategy", description: "How are they reaching customers?" },
      { field: "Channels", description: "Digital, field, platform partnerships" },
      { field: "Sales Complexity", description: "Transactional vs consultative" },
      { field: "Adoption Rate", description: "Speed of initial growth" }
    ]
  },
  {
    icon: BarChart,
    category: "11. Product-Market Fit / Signals",
    fields: [
      { field: "Customer Ratings", description: "NPS, G2, TrustPilot, etc." },
      { field: "Engagement", description: "DAUs / MAUs, retention if available" },
      { field: "Feedback", description: "Customer interviews, anecdotes" }
    ]
  },
  {
    icon: Shield,
    category: "12. Strategic & Optional",
    fields: [
      { field: "Regulatory Risk", description: "Any flagged concerns" },
      { field: "IP / Patents", description: "Defensive moat or tech licensing?" },
      { field: "Exit Potential", description: "M&A, IPO readiness" },
      { field: "Milestones", description: "Past and near-term upcoming" },
      { field: "Notable Partners", description: "GTM, data, or infra partners" }
    ]
  },
  {
    icon: Scale,
    category: "13. Benchmarking",
    fields: [
      { field: "Implied Valuation Multiples", description: "From comps or public peers" },
      { field: "Comparable Multiple", description: "Industry median (if public)" },
      { field: "Revenue Estimate", description: "LLM-estimated if unknown" }
    ]
  }
]

export function DataFieldsTable() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-sm border rounded-full bg-muted/50">
              <Database className="h-4 w-4" />
              <span>Comprehensive Data Coverage</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Every Data Point Your Business Needs
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From basic company info to deep market insights - we enrich across 100+ fields
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {dataCategories.map((category, index) => {
              const Icon = category.icon
              return (
                <div key={index} className="bg-background rounded-lg border overflow-hidden">
                  <div className="bg-muted/50 px-3 py-2 border-b">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold text-sm">{category.category}</h3>
                    </div>
                  </div>

                  <div className="p-3">
                    <div className="space-y-1">
                      {category.fields.map((item, fieldIndex) => (
                        <div key={fieldIndex} className="grid grid-cols-5 gap-1 py-0.5">
                          <div className="col-span-2 text-xs font-medium">
                            {item.field}
                          </div>
                          <div className="col-span-3 text-xs text-muted-foreground">
                            {item.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-12 text-center">
            <p className="text-lg text-muted-foreground mb-6">
              Can't find the field you need? Our AI can extract any custom data point.
            </p>
            <button className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity">
              See It In Action →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}