/**
 * API-specific type definitions
 */

// ============================================
// API Route Types
// ============================================

export interface APIContext {
  request: Request
  params?: Record<string, string>
}

export interface APIHeaders {
  'Content-Type': string
  Authorization?: string
  'X-API-Key'?: string
}

// ============================================
// Enrichment API Types
// ============================================

export interface EnrichmentAPIRequest {
  prompt: string
  rowData: Record<string, any>
  columnName: string
  headers: string[]
  allData?: any[]
  contextColumns?: string[]
  attachmentContext?: string
  model?: string
  formatMode?: 'strict' | 'flexible' | 'custom'
  customFormat?: {
    type: string
    format: string
    example: string
  }
}

export interface EnrichmentAPIResponse {
  success: boolean
  result?: string
  explanation?: string
  citations?: Array<{
    uri: string
    title: string
    snippet?: string
  }>
  error?: string
  provider?: string
  model?: string
  confidence?: number
  verification?: Record<string, any>
}

// ============================================
// Generation API Types
// ============================================

export interface VibeGenerateRequest {
  prompt: string
  headers?: string[]
  data?: any[]
  existingCode?: string
  isDesignMode?: boolean
  isModification?: boolean
}

export interface VibeGenerateResponse {
  success: boolean
  code?: string
  error?: string
  metadata?: {
    model: string
    tokens: number
    duration: number
  }
}

export interface VibeSchemaRequest {
  prompt: string
  template?: string
}

export interface VibeSchemaResponse {
  success: boolean
  schema?: {
    headers: string[]
    sampleData: any[]
    description: string
  }
  error?: string
}

export interface VibeArtifactRequest {
  prompt: string
  headers: string[]
  data: any[]
}

export interface VibeArtifactResponse {
  success: boolean
  html?: string
  error?: string
}

// ============================================
// Analysis API Types
// ============================================

export interface AnalysisRequest {
  headers: string[]
  data: any[][]
  analysisType?: 'overview' | 'correlations' | 'trends' | 'anomalies'
}

export interface AnalysisResponse {
  success: boolean
  analysis?: {
    summary: string
    insights: string[]
    recommendations: string[]
    metrics: Record<string, any>
  }
  error?: string
}

// ============================================
// Dashboard API Types
// ============================================

export interface DashboardGenerateRequest {
  headers: string[]
  data: any[][]
  prompt?: string
  style?: 'modern' | 'classic' | 'minimal'
  components?: string[]
}

export interface DashboardGenerateResponse {
  success: boolean
  dashboard?: {
    html: string
    config: Record<string, any>
    components: Array<{
      type: string
      data: any
      options: any
    }>
  }
  error?: string
}

// ============================================
// Email Generation API Types
// ============================================

export interface EmailGenerateRequest {
  template: 'marketing' | 'newsletter' | 'notification' | 'custom'
  subject: string
  recipients: string[]
  data: Record<string, any>
  personalization?: boolean
}

export interface EmailGenerateResponse {
  success: boolean
  emails?: Array<{
    to: string
    subject: string
    html: string
    text?: string
  }>
  error?: string
}

// ============================================
// Filter API Types
// ============================================

export interface FilterRequest {
  headers: string[]
  data: any[][]
  filters: Array<{
    column: string
    operator: string
    value: any
  }>
}

export interface FilterResponse {
  success: boolean
  filteredData?: any[][]
  matchCount?: number
  error?: string
}

// ============================================
// Extract API Types
// ============================================

export interface ExtractRequest {
  text: string
  extractType: 'emails' | 'urls' | 'phones' | 'dates' | 'numbers' | 'custom'
  pattern?: string
}

export interface ExtractResponse {
  success: boolean
  extracted?: string[]
  count?: number
  error?: string
}

// ============================================
// File Upload Types
// ============================================

export interface FileUploadRequest {
  file: File
  type: 'attachment' | 'data' | 'template'
  metadata?: Record<string, any>
}

export interface FileUploadResponse {
  success: boolean
  fileId?: string
  url?: string
  parsedContent?: string
  error?: string
}

// ============================================
// AI Provider Types
// ============================================

export interface OpenAIConfig {
  apiKey: string
  model: 'gpt-4o' | 'gpt-5-nano' | 'gpt-3.5-turbo'
  maxTokens?: number
  temperature?: number
}

export interface AnthropicConfig {
  apiKey: string
  model: 'claude-3-5-sonnet-20241022' | 'claude-3-opus-20240229'
  maxTokens?: number
  temperature?: number
}

export interface PerplexityConfig {
  apiKey: string
  model: 'llama-3.1-sonar-small-128k-online'
  searchDomains?: string[]
}

export interface GeminiConfig {
  apiKey: string
  model: 'gemini-1.5-flash-8b-latest'
  useGrounding?: boolean
}

// ============================================
// Error Response Types
// ============================================

export interface APIError {
  error: string
  code?: string
  statusCode: number
  details?: any
  timestamp: string
}

export interface ValidationError {
  field: string
  message: string
  value?: any
}

export interface RateLimitError {
  error: 'RATE_LIMIT_EXCEEDED'
  retryAfter: number
  limit: number
  remaining: number
}

// ============================================
// Webhook Types
// ============================================

export interface WebhookPayload {
  event: string
  data: any
  timestamp: string
  signature?: string
}

export interface WebhookResponse {
  received: boolean
  processed?: boolean
  error?: string
}