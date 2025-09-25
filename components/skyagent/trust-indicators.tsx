"use client"

import React from "react"
import { Shield, Lock, Database, Trash2, Download, Key } from "lucide-react"

export function TrustIndicators() {
  return (
    <section className="py-20 border-t">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Enterprise-Grade Privacy & Security
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your data stays yours. Always private, never used for training.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-3 mx-auto">
              <Shield className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">100%</div>
            <div className="text-sm text-muted-foreground">Private Data</div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-3 mx-auto">
              <Database className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">Never</div>
            <div className="text-sm text-muted-foreground">Trains Our Models</div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-3 mx-auto">
              <Trash2 className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">Zero</div>
            <div className="text-sm text-muted-foreground">Data Retention</div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-3 mx-auto">
              <Lock className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">256-bit</div>
            <div className="text-sm text-muted-foreground">AES Encryption</div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-3 mx-auto">
              <Download className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">Instant</div>
            <div className="text-sm text-muted-foreground">Data Export</div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary mb-3 mx-auto">
              <Key className="h-6 w-6" />
            </div>
            <div className="text-2xl font-bold">You Own</div>
            <div className="text-sm text-muted-foreground">Your Data</div>
          </div>
        </div>

        {/* Differentiation Section */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8">
            The Lighthouse AI Difference
          </h3>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6">
              <h4 className="font-semibold mb-2">Multi-Model Intelligence</h4>
              <p className="text-sm text-muted-foreground">
                We route requests to the best AI model for each data type, ensuring maximum accuracy and cost efficiency
              </p>
            </div>

            <div className="text-center p-6">
              <h4 className="font-semibold mb-2">Natural Language Interface</h4>
              <p className="text-sm text-muted-foreground">
                No SQL or coding required. Just describe what data you need in plain English
              </p>
            </div>

            <div className="text-center p-6">
              <h4 className="font-semibold mb-2">Scale Without Limits</h4>
              <p className="text-sm text-muted-foreground">
                Process millions of rows simultaneously with our distributed architecture
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}