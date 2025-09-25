import { AIProvider, EnrichmentResult, ProviderConfig } from './provider-interface'
import { validateResponse, extractFromVerboseResponse } from '../response-validator'
import { FormatSpecification, applyTransformations, validateAgainstSpec } from '../format-specification'
import { apiCache, withCache } from '../api-cache'

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
  usage?: {
    prompt_tokens: number
    completion_tokens: number
  }
}

export class OpenAIProvider implements AIProvider {
  name = 'openai'
  private apiKey: string
  private model: string
  private maxTokens: number
  private baseUrl = 'https://api.openai.com/v1/responses'  // Correct GPT-5 endpoint

  constructor(config: ProviderConfig) {
    this.apiKey = config.apiKey || process.env.OPENAI_API_KEY || ''
    this.model = config.model || 'gpt-5-nano'
    // Optimized for GPT-5 Nano - highest throughput for simple tasks
    this.maxTokens = config.maxTokens || 800

    if (!this.apiKey) {
      console.warn('OpenAI API key not configured')
    }
  }

  async enrichValue(
    value: string,
    prompt: string,
    context?: Record<string, any>,
    formatSpec?: FormatSpecification
  ): Promise<EnrichmentResult> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured')
    }

    // Generate cache key for this request
    const cacheKey = apiCache.generateKey({
      model: this.model,
      value,
      prompt,
      context,
      formatSpec
    })

    // Try to get cached result first
    return withCache(cacheKey, async () => {
      // Build the JSON schema for structured output with better instructions
    let systemPrompt = `You are a JSON function that classifies, formats, and enriches data.

CRITICAL RULES:
1. The "Target Entity" field contains the SPECIFIC item to work with
2. Use your knowledge to accurately provide the requested information
3. For data extraction from context, use ONLY the provided context
4. NEVER return data for a different entity with a similar name

Return ONLY valid JSON matching this schema:
{
  "value": "string | null",
  "confidence": 0.0-1.0,
  "status": "success" | "needs_review" | "insufficient_data" | "multiple_matches",
  "reason": "string if not success",
  "verification": {
    "entity_matched": "string describing what was matched",
    "based_on": "what was used (knowledge or context)"
  }
}

VALIDATION BEFORE RETURNING:
- Verify you're working with the correct entity
- Set confidence based on certainty (1.0 = definite, 0.7 = probable, 0.3 = guess)
- Use status:"success" when you can provide a value
- Provide your best answer based on available information

NEVER DO THIS:
❌ Return data for a different entity
❌ Mix data from multiple sources`
    
    // Add format specification if provided
    if (formatSpec) {
      systemPrompt += `\n\nEXACT FORMAT REQUIREMENTS:\n`
      systemPrompt += `Data Type: ${formatSpec.dataType}\n`
      if (formatSpec.subType) systemPrompt += `Sub Type: ${formatSpec.subType}\n`
      systemPrompt += `Pattern: ${formatSpec.pattern}\n`
      systemPrompt += `REQUIRED FORMAT EXAMPLES: ${formatSpec.examples.join(', ')}\n`
      
      if (formatSpec.rules.required.length > 0) {
        systemPrompt += `Must Include: ${formatSpec.rules.required.join(', ')}\n`
      }
      if (formatSpec.rules.forbidden.length > 0) {
        systemPrompt += `Must NOT Include: ${formatSpec.rules.forbidden.join(', ')}\n`
      }
      
      systemPrompt += `\nThe "value" field MUST match one of the format examples EXACTLY.`
    }

    // Build user prompt with better structured context
    let userPrompt = `Target Entity: "${value || 'empty'}"\n`
    userPrompt += `Task: ${prompt}\n\n`
    
    if (context && Object.keys(context).length > 0) {
      // Structure context for clarity
      if (context.rowData) {
        userPrompt += `Row Data for THIS entity:\n`
        Object.entries(context.rowData).forEach(([key, val]) => {
          userPrompt += `- ${key}: ${val}\n`
        })
      }
      
      if (context.attachments) {
        userPrompt += `\nAdditional Context:\n${context.attachments}\n`
      }
      
      userPrompt += `\nIMPORTANT: Use the above context for data extraction tasks.\n`
    }
    
    // Add context if available for extraction
    if (context?.rowData) {
      userPrompt += `\nThis is a data extraction task. Use the provided context data.\n`
    }
    
    userPrompt += `\nReturn JSON only with your result.`

    try {
      // Use GPT-5 Responses API format according to migration guide
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          input: userPrompt,  // Simple string input for single user message
          instructions: systemPrompt,  // System instructions go here
          reasoning: { effort: 'minimal' },  // MUST use minimal to avoid reasoning-only responses
          text: {
            verbosity: 'low',  // GPT-5 specific: Keep responses concise
            format: {
              type: 'json_schema',  // Use json_schema for structured output
              name: 'enrichment_response',  // Required name field for GPT-5
              strict: true,
              schema: {
                type: 'object',
                properties: {
                  value: { type: 'string', nullable: true },  // Use nullable instead of array type
                  confidence: { type: 'number', minimum: 0, maximum: 1 },
                  status: { type: 'string', enum: ['success', 'needs_review', 'insufficient_data', 'multiple_matches'] },
                  reason: { type: 'string' },
                  verification: {
                    type: 'object',
                    properties: {
                      entity_matched: { type: 'string' },
                      based_on: { type: 'string' }
                    },
                    required: ['entity_matched', 'based_on'],  // Required for nested objects in GPT-5
                    additionalProperties: false
                  }
                },
                required: ['value', 'confidence', 'status', 'reason', 'verification'],
                additionalProperties: false
              }
            }
          },
          tool_choice: 'none',  // Disable tools to ensure direct response
          max_output_tokens: 5000  // Increased to ensure enough tokens after reasoning
        })
      })

      if (!response.ok) {
        const error = await response.text()
        throw new Error(`OpenAI API error: ${response.status} - ${error}`)
      }

      const data: any = await response.json()

      // Log the full response structure for debugging
      console.log('[OpenAI] GPT-5 response structure:', JSON.stringify(data, null, 2))

      // GPT-5 Responses API returns output array with message objects
      let responseContent = ''

      // Check for structured output first (when using json_schema format)
      if (data.output_parsed) {
        // Structured output is already parsed
        responseContent = JSON.stringify(data.output_parsed)
        console.log('[OpenAI] Using output_parsed for structured response')
      }
      // Extract from the correct GPT-5 response structure
      else if (data.output && Array.isArray(data.output)) {
        // Find the message output (not reasoning)
        const messageOutput = data.output.find((item: any) => item.type === 'message')
        if (messageOutput && messageOutput.content && Array.isArray(messageOutput.content)) {
          // Find the output_text content
          const textContent = messageOutput.content.find((c: any) => c.type === 'output_text')
          if (textContent && textContent.text) {
            responseContent = textContent.text
          }
        }
      }
      // Fallback to output_text if present
      else if (data.output_text) {
        responseContent = data.output_text
      }

      // Check status for incomplete responses
      if (!responseContent && data.status === 'incomplete') {
        console.error('[OpenAI] Incomplete response - likely hit token limit. Details:', data.incomplete_details)
        throw new Error(`Incomplete response: ${data.incomplete_details?.reason || 'unknown reason'}`)
      }

      if (!responseContent) {
        // Log reasoning tokens if present
        if (data.usage?.output_tokens_details?.reasoning_tokens) {
          console.error('[OpenAI] Reasoning tokens used:', data.usage.output_tokens_details.reasoning_tokens)
        }
        console.error('[OpenAI] No content found in response. Status:', data.status)
        throw new Error(`No response from OpenAI model ${this.model} - may need higher max_output_tokens`)
      }

      // Parse the JSON response
      let parsedResponse: any
      try {
        parsedResponse = JSON.parse(responseContent)
        
      } catch (parseError) {
        // If JSON parsing fails, try to repair
        return await this.repairAndRetry(value, prompt, context, responseContent, formatSpec)
      }

      // Validate the response structure
      // Use format spec if provided, otherwise detect from prompt
      let dataType = formatSpec?.dataType || 'text'
      
      if (!formatSpec) {
        const promptLower = prompt.toLowerCase()
        
        if (promptLower.includes('email')) dataType = 'email'
        else if (promptLower.includes('website') || promptLower.includes('url')) dataType = 'url'
        else if (promptLower.includes('phone')) dataType = 'phone'
        else if (promptLower.includes('revenue') || promptLower.includes('funding')) dataType = 'currency'
        else if (promptLower.includes('date') || promptLower.includes('founded')) dataType = 'date'
        else if (promptLower.includes('ceo') || promptLower.includes('founder')) dataType = 'ceo'
        else if (promptLower.includes('employees') || promptLower.includes('count')) dataType = 'number'
      }
      
      // Get raw value - ensure we extract just the value field
      let rawValue
      if (typeof parsedResponse === 'object' && parsedResponse !== null) {
        // Extract just the value field from JSON response
        rawValue = parsedResponse.value !== undefined ? parsedResponse.value : null
      } else {
        rawValue = parsedResponse || value
      }
      
      // Handle null/not found cases
      if (rawValue === null || rawValue === undefined) {
        if (parsedResponse?.status === 'not_found' || parsedResponse?.status === 'insufficient_data') {
          rawValue = ''  // Return empty string for not found
        } else {
          rawValue = value || ''  // Fallback to original value or empty
        }
      }
      
      // Ensure rawValue is not an object
      if (typeof rawValue === 'object' && rawValue !== null) {
        console.warn('[OpenAI] Warning: rawValue is an object, extracting value field')
        rawValue = rawValue.value || ''
      }
      
      // If response is verbose, try extraction
      if (rawValue && typeof rawValue === 'string' && rawValue.length > 50 && dataType !== 'text') {
        const extracted = extractFromVerboseResponse(rawValue, dataType)
        if (extracted) {
          rawValue = extracted
        }
      }
      
      // Apply format specification if provided
      let enrichedValue = rawValue || ''
      
      if (formatSpec) {
        // Apply transformations from format spec
        enrichedValue = applyTransformations(enrichedValue, formatSpec)
      }
      
      // Set confidence and status from the AI response
      const confidence = parsedResponse.confidence || 0.8
      const status = parsedResponse.status || 'success'

      // Final safety check - ensure value is never an object
      let safeValue = enrichedValue
      if (typeof safeValue === 'object' && safeValue !== null) {
        console.warn('[OpenAI] Warning: enrichedValue is still an object, extracting value field')
        safeValue = safeValue.value || ''
      }
      if (safeValue === null || safeValue === undefined) {
        safeValue = ''
      }
      // Ensure it's a string
      safeValue = String(safeValue)
      
      return {
        value: safeValue,
        sources: [], // OpenAI doesn't provide web sources
        fullResponse: responseContent,
        metadata: {
          provider: this.name,
          model: this.model,
          confidence,
          status,
          reason: parsedResponse.reason,
          verification: {
            ...parsedResponse.verification,
            format_valid: true,
            format_spec_used: !!formatSpec
          },
          citations: [], // No web citations for classification
          query: prompt,
          entity: value,
          timestamp: new Date().toISOString(),
          usage: data.usage,
          dataType: dataType,
          formatSpec: formatSpec
        }
      }
    } catch (error: any) {
      console.error('OpenAI provider error:', error)
      throw error
    }
    }, 10 * 60 * 1000) // Cache for 10 minutes
  }

  private async repairAndRetry(
    value: string,
    prompt: string,
    context: Record<string, any> | undefined,
    invalidJson: string,
    formatSpec?: FormatSpecification
  ): Promise<EnrichmentResult> {
    // Try to repair the JSON
    const repairPrompt = `The following JSON is invalid. Please repair it and return valid JSON only:
${invalidJson}

Required schema:
{
  "value": "string or null",
  "confidence": "number between 0 and 1", 
  "status": "success | needs_review | not_found",
  "reason": "string (optional)"
}`

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          input: repairPrompt,
          reasoning: { effort: 'minimal' },
          text: {
            verbosity: 'low',
            format: {
              type: 'json_schema',
              name: 'repair_response',
              strict: false,  // Allow flexibility when repairing
              schema: {
                type: 'object',
                properties: {
                  value: { type: 'string', nullable: true },
                  confidence: { type: 'number' },
                  status: { type: 'string' },
                  reason: { type: 'string' }
                },
                required: ['value'],
                additionalProperties: true
              }
            }
          },
          tool_choice: 'none',
          max_output_tokens: 2000
        })
      })

      if (!response.ok) {
        throw new Error('Failed to repair JSON')
      }

      const data: any = await response.json()

      // Handle GPT-5 response format (same as main function)
      let responseContent = ''
      if (data.output && Array.isArray(data.output)) {
        const messageOutput = data.output.find((item: any) => item.type === 'message')
        if (messageOutput && messageOutput.content && Array.isArray(messageOutput.content)) {
          const textContent = messageOutput.content.find((c: any) => c.type === 'output_text')
          if (textContent && textContent.text) {
            responseContent = textContent.text
          }
        }
      }
      if (!responseContent && data.output_text) {
        responseContent = data.output_text
      }
      if (!responseContent) {
        responseContent = '{}'
      }
      const repairedJson = JSON.parse(responseContent)
      
      // Apply format spec if provided
      let finalValue = repairedJson.value || value
      if (formatSpec) {
        finalValue = applyTransformations(finalValue, formatSpec)
      }

      return {
        value: finalValue,
        sources: [],
        fullResponse: responseContent,
        metadata: {
          provider: this.name,
          model: this.model,
          confidence: repairedJson.confidence || 0.3,
          status: repairedJson.status || 'needs_review',
          reason: repairedJson.reason || 'JSON repair was required',
          repaired: true
        }
      }
    } catch (error) {
      // Final fallback
      return {
        value: value,
        sources: [],
        fullResponse: invalidJson,
        metadata: {
          provider: this.name,
          model: this.model,
          confidence: 0,
          status: 'needs_review',
          reason: 'Failed to get valid JSON response',
          error: error?.toString()
        }
      }
    }
  }

  // Not used for classification tasks, but required by interface
  async findUniqueItem(
    searchType: string,
    foundItems: Set<string>,
    index: number
  ): Promise<any> {
    throw new Error('OpenAI provider does not support search tasks - use for classification only')
  }
}