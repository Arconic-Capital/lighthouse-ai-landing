/**
 * Central type definitions for the application
 */

// ============================================
// Data Types
// ============================================

export interface SpreadsheetData {
  headers: string[]
  rows: string[][]
}

export interface CellPosition {
  row: number
  col: number
}

export interface CellMetadata {
  query: string
  response: string
  citations?: Citation[]
  timestamp: string
  isEnriched: boolean
  provider?: string
  model?: string
  confidence?: number
  status?: string
  verification?: Record<string, unknown>
  entity?: string
  routerType?: string
  estimatedCost?: number
}

export interface Citation {
  uri: string
  title: string
  snippet?: string
}

// ============================================
// Enrichment Types
// ============================================

export type FormatMode = 'strict' | 'flexible' | 'custom'

export interface CustomFormat {
  type: string
  format: string
  example: string
}

export interface ColumnEnrichmentConfig {
  columnIndex: number
  columnName: string
  prompt: string
  formatMode: FormatMode
  dataType?: string
  customFormat?: CustomFormat
  isConfigured: boolean
  attachments?: ColumnAttachment[]
  useAttachmentsAsContext?: boolean
  contextColumns?: Set<number>
  enrichmentRange?: 'first' | 'all'
  firstN?: number
  showAdvanced?: boolean
  selectedContextColumnNames?: string[]
  selectedModel?: string
}

export interface EnrichmentStatus {
  enriching: boolean
  currentRow?: number
  prompt?: string
}

// ============================================
// File & Attachment Types
// ============================================

export type FileType = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'text'

export interface ColumnAttachment {
  id: string
  filename: string
  fileType: FileType
  uploadedAt: string
  size: number
  parsedContent?: string
  filepath?: string
  url?: string
}

export interface CellAttachment extends ColumnAttachment {
  rowIndex: number
  colIndex: number
}

// ============================================
// Tab & Navigation Types
// ============================================

export type TabType = 'spreadsheet' | 'dashboard' | 'analysis' | 'vibe'

export interface Tab {
  id: string
  type: TabType
  title: string
  permanent?: boolean
  data?: Record<string, unknown>
  metadata?: TabMetadata
}

export interface TabMetadata {
  sourceColumns?: string[]
  createdAt?: Date
  prompt?: string
  analysisType?: string
}

// ============================================
// Visualization Types
// ============================================

export interface VisualizationConfig {
  type: 'chart' | 'table' | 'metric' | 'custom'
  chartType?: 'bar' | 'line' | 'pie' | 'scatter' | 'area'
  title?: string
  description?: string
  data: any[]
  options?: Record<string, any>
}

export interface GeneratedVisualization {
  code: string
  artifactHtml?: string
  prompt: string
  timestamp: Date
  error?: string
}

// ============================================
// Chat & AI Types
// ============================================

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: {
    model?: string
    tokens?: number
    error?: boolean
  }
}

export interface AIProvider {
  name: 'openai' | 'anthropic' | 'perplexity' | 'gemini'
  model: string
  apiKey: string
  maxTokens?: number
  temperature?: number
}

// ============================================
// Template Types
// ============================================

export interface TemplateDefinition {
  id: string
  name: string
  description: string
  category: string
  columns: TemplateColumn[]
  sampleData: Record<string, any>[]
  icon?: string
  tags?: string[]
}

export interface TemplateColumn {
  name: string
  type: string
  description?: string
  required?: boolean
  example?: string
}

// ============================================
// Project Types
// ============================================

export interface ProjectMetadata {
  id: string
  name: string
  type: 'data' | 'output'
  subtype: string
  createdAt: Date
  lastModified: Date
  status: ProjectStatus
  metadata?: {
    rows?: number
    columns?: number
    platform?: string
    views?: number
    engagement?: number
  }
}

export type ProjectStatus = 'draft' | 'in_progress' | 'complete' | 'published'

// ============================================
// Filter & Selection Types
// ============================================

export interface FilterCriteria {
  column: string
  operator: FilterOperator
  value?: string
}

export type FilterOperator = 'equals' | 'contains' | 'greater' | 'less' | 'empty' | 'not_empty'
export type SelectionMode = 'single' | 'multiple' | 'range'

// ============================================
// API Types
// ============================================

export interface APIResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  metadata?: Record<string, any>
}

export interface EnrichmentRequest {
  prompt: string
  headers: string[]
  data: any[]
  columnIndex?: number
  contextColumns?: number[]
  model?: string
  formatMode?: FormatMode
}

export interface GenerationRequest {
  prompt: string
  headers?: string[]
  data?: any[]
  existingCode?: string
  isDesignMode?: boolean
  template?: string
}

// ============================================
// Error Types
// ============================================

export class AppError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
  errorInfo?: any
}

// ============================================
// Utility Types
// ============================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Nullable<T> = T | null | undefined

export type ValueOf<T> = T[keyof T]

export type AsyncFunction<T = any> = (...args: any[]) => Promise<T>

// ============================================
// Component Props Types
// ============================================

export interface BaseComponentProps {
  className?: string
  children?: React.ReactNode
}

export interface DialogProps extends BaseComponentProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
}

export interface TableProps extends BaseComponentProps {
  headers: string[]
  data: any[][]
  onCellClick?: (row: number, col: number) => void
  onCellEdit?: (row: number, col: number, value: string) => void
  selectable?: boolean
  editable?: boolean
}

// ============================================
// Export all types
// ============================================

export * from './api'
export * from './store'