"use client"

import React from "react"
import { ArrowUpRight } from "lucide-react"

const companies = [
  { name: "Google", description: "Search & Cloud" },
  { name: "Microsoft", description: "Enterprise Solutions" },
  { name: "Amazon", description: "AWS Infrastructure" },
  { name: "Apple", description: "Innovation Design" },
  { name: "Meta", description: "Social Networks" },
  { name: "Tesla", description: "Electric Vehicles" },
  { name: "Netflix", description: "Streaming Media" },
  { name: "Spotify", description: "Music Platform" }
]

export function CompanyLogos() {
  return (
    <section className="py-16 border-y">
      <div className="container mx-auto px-4">
        <p className="text-center text-sm text-muted-foreground mb-8 uppercase tracking-wider">
          Trusted by fast-growing startups
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden">
          {companies.map((company, index) => (
            <div
              key={index}
              className="relative bg-background p-8 group cursor-pointer transition-all duration-300 hover:bg-muted/50"
            >
              {/* Logo/Name */}
              <div className="flex flex-col items-center justify-center h-20 transition-transform duration-300 group-hover:-translate-y-2">
                <span className="text-xl font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                  {company.name}
                </span>
                <span className="text-xs text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {company.description}
                </span>
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="absolute bottom-4 right-4">
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}