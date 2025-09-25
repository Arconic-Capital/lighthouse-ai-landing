"use client"

import React from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "What types of data can Lighthouse AI enrich?",
    answer: "Lighthouse AI can enrich any structured data in CSV format. Common enrichments include company information (industry, size, revenue), contact details (titles, departments), product data (descriptions, categories), location intelligence, and custom fields based on your specific needs. Simply describe what you want in natural language."
  },
  {
    question: "How accurate is the enriched data?",
    answer: "Our multi-model AI system cross-validates data from multiple sources to ensure high accuracy. We achieve 95%+ accuracy for standard enrichments like company data and industry classification. Each enrichment includes confidence scores and source citations so you can verify the quality."
  },
  {
    question: "How many rows can I process at once?",
    answer: "Our system can handle massive datasets. Free tier supports 100 rows, Professional handles 10,000 rows per month, Business processes 50,000 rows, and Enterprise plans have unlimited capacity. We've successfully processed datasets with millions of rows for enterprise clients."
  },
  {
    question: "What's the difference between Lighthouse AI and manual research?",
    answer: "Manual research takes 5-10 minutes per row and costs $200+/hour for contractors. Lighthouse AI processes thousands of rows in minutes at $0.03 per enrichment. Plus, our AI ensures consistent formatting and eliminates human error that occurs with manual data entry."
  },
  {
    question: "Is my data secure?",
    answer: "Absolutely. We use bank-grade encryption for all data transfers and storage. Your data is never used to train our models or shared with other customers. We're SOC 2 Type II certified and GDPR compliant. Enterprise plans offer on-premise deployment for maximum security."
  },
  {
    question: "Can I integrate Lighthouse AI with my existing tools?",
    answer: "Yes! We offer API access starting with Professional plans. Integrate directly with your CRM (Salesforce, HubSpot), data warehouses (Snowflake, BigQuery), or any system via our RESTful API. Enterprise plans include custom integrations and dedicated support."
  },
  {
    question: "What if the AI can't find certain data?",
    answer: "If data doesn't exist publicly or in our sources, the field remains empty rather than guessing. Our system clearly marks which fields couldn't be enriched and why. You're only charged for successful enrichments, not attempted ones."
  },
  {
    question: "How does pricing work?",
    answer: "Pricing is based on rows successfully enriched per month. Free tier includes 100 rows for testing. Paid plans start at $299/month for 10,000 rows. No setup fees, no hidden charges. Unused rows don't roll over, but you can purchase additional rows as needed."
  }
]

export function FAQSection() {
  return (
    <section id="faq" className="py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to know about data enrichment with AI
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left hover:no-underline hover:text-primary transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Contact Support */}
          <div className="mt-12 p-6 bg-muted/50 rounded-lg text-center">
            <h3 className="text-lg font-semibold mb-2">Still have questions?</h3>
            <p className="text-muted-foreground mb-4">
              Can't find the answer you're looking for? Our support team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="text-primary hover:underline">
                Visit Help Center
              </button>
              <span className="text-muted-foreground hidden sm:block">•</span>
              <button className="text-primary hover:underline">
                Contact Support
              </button>
              <span className="text-muted-foreground hidden sm:block">•</span>
              <button className="text-primary hover:underline">
                Join Community
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}