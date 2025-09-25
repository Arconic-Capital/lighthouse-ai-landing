"use client"

import React from "react"
import { Database } from "lucide-react"

const slideData = [
  {
    category: "1. Basic Company Info",
    fields: ["Company Name", "Website", "Location", "Founding Year", "Founders", "# Employees", "Contact Info"]
  },
  {
    category: "2. Market Framing",
    fields: ["Industry", "Sub-Industry", "AI Disruption Propensity", "Market Size"]
  },
  {
    category: "3. Customer & Segmentation",
    fields: ["Segment", "Target Persona", "Customer Profile", "Sales Motion", "Sales Cycle Length", "# of Customers"]
  },
  {
    category: "4. Product",
    fields: ["Product Name", "Description", "Problem Solved", "Pain Intensity", "Unique Features", "Adoption"]
  },
  {
    category: "5. Value Proposition",
    fields: ["Value Proposition", "Moat"]
  },
  {
    category: "6. Business Model",
    fields: ["Model Type", "Revenue Model", "Pricing Strategy", "Unit Economics", "Capital Intensity"]
  },
  {
    category: "7. Talent & Team",
    fields: ["Team Depth", "Key Team Members", "Board Members", "Advisors"]
  },
  {
    category: "8. Financials",
    fields: ["Capital Raised", "Stage", "Lead Investors", "Estimated Revenue", "Burn Rate", "Runway"]
  },
  {
    category: "9. Competitive Landscape",
    fields: ["Competitors", "Comparable Companies", "Industry Multiples", "Market Fragmentation"]
  },
  {
    category: "10. GTM & Execution",
    fields: ["Go-to-Market Strategy", "Channels", "Sales Complexity", "Adoption Rate"]
  },
  {
    category: "11. Product-Market Fit / Signals",
    fields: ["Customer Ratings", "Engagement", "Feedback"]
  },
  {
    category: "12. Strategic & Optional",
    fields: ["Regulatory Risk", "IP / Patents", "Exit Potential", "Milestones", "Notable Partners"]
  }
]

export function DataFieldsSlide() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Lighthouse uses comprehensive data enrichment
              <br />
              models based on data and human expertise
            </h2>
            <p className="text-base text-muted-foreground">
              Example Data we are tracking
            </p>
          </div>

          <div className="bg-background border-2 rounded-xl p-5">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              {slideData.map((item, index) => (
                <div key={index} className="space-y-1">
                  <h3 className="font-semibold text-sm text-primary">
                    {item.category}
                  </h3>
                  <div className="space-y-0.5">
                    {item.fields.slice(0, 4).map((field, fieldIndex) => (
                      <div key={fieldIndex} className="text-xs text-muted-foreground leading-relaxed">
                        • {field}
                      </div>
                    ))}
                    {item.fields.length > 4 && (
                      <div className="text-xs text-muted-foreground italic leading-relaxed">
                        + {item.fields.length - 4} more fields
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t text-center">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold">100+ data points</span> across{" "}
                <span className="font-semibold">12 categories</span> •{" "}
                Custom fields available on request
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}