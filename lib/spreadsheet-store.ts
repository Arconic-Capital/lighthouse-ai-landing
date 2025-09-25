import { create } from "zustand"
import { subscribeWithSelector } from 'zustand/middleware'
import { FormatMode, CustomFormat } from "@/lib/enrichment-utils"
import { indexedDBStorage } from "@/lib/storage/indexed-db"
import { TemplateDefinition } from "@/src/types/templates"
import { prepareAttachmentContext } from "./context-manager"
import { useHistoryStore } from "@/lib/stores/history-store"
import { debounce } from "@/lib/utils/data"
import { toast } from "sonner"
import { ENRICHMENT_CONFIG, getOptimalConfig } from "./enrichment-config"

interface EnrichmentStatus {
  enriching: boolean
  currentRow?: number
  totalRows?: number
  prompt?: string
  progress?: number
  state?: 'idle' | 'enriching' | 'completed' | 'partial' | 'error'
}

type CellEnrichmentState = 'pending' | 'loading' | 'completed' | 'error'

interface CellEnrichmentStatus {
  state: CellEnrichmentState
  queuePosition?: number
  error?: string
}

interface ColumnFormatPreference {
  formatMode: FormatMode
  dataType?: string
  customFormat?: CustomFormat
}

interface ColumnAttachment {
  id: string
  filename: string
  fileType: 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'text'
  uploadedAt: string
  size: number
  parsedContent?: string
  filepath?: string  // Internal filepath for deletion
  url?: string       // Deprecated - no longer using public URLs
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
  // Advanced configuration options
  contextColumns?: Set<number> // Selected context columns for enrichment
  enrichmentRange?: 'first' | 'all' // Whether to enrich first N or all rows
  firstN?: number // Number of rows to enrich if range is 'first'
  showAdvanced?: boolean // Whether advanced options were shown
  selectedContextColumnNames?: string[] // Names of selected context columns for display
  selectedModel?: string // The AI model selected for enrichment
  // Progress tracking
  enrichedRows?: Set<number> // Track which rows have been enriched
  totalRows?: number // Total rows when enrichment started
  lastEnrichedRow?: number // Last row that was enriched
}

interface ColumnAnalysis {
  columnName: string
  columnIndex: number
  totalCells: number
  filledCells: number
  emptyCells: number
  completeness: number
  dataTypes: {
    emails: number
    urls: number
    numbers: number
    dates: number
    text: number
  }
  uniqueValues: number
  mostCommon: { value: string; count: number }[]
}

interface DataAnalysis {
  totalRows: number
  totalColumns: number
  overallCompleteness: number
  columnAnalyses: ColumnAnalysis[]
  enrichmentSuggestions: string[]
  insights: string[]
}

interface ProjectMetadata {
  id: string
  name: string
  type: 'data' | 'output'
  subtype: string
  createdAt: Date
  lastModified: Date
  status: 'draft' | 'in_progress' | 'complete' | 'published'
  metadata?: {
    rows?: number
    columns?: number
    platform?: string
    views?: number
    engagement?: number
  }
}

interface FilterCriteria {
  column: string
  operator: 'equals' | 'contains' | 'greater' | 'less' | 'empty' | 'not_empty'
  value?: string
}

type SelectionMode = 'single' | 'multiple' | 'range'

interface CellMetadata {
  query: string
  response: string
  citations?: Array<{ uri: string; title: string; snippet?: string }>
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

interface GenerationMetadata {
  prompt: string
  query: string
  response: string
  citations: string[]
  timestamp: string
  itemsFound: number
  requestedCount: number
  source: string
}

export interface Tab {
  id: string
  type: 'spreadsheet' | 'dashboard' | 'analysis' | 'vibe'
  title: string
  permanent?: boolean
  data?: Record<string, unknown> // Store dashboard or analysis data
  metadata?: {
    sourceColumns?: string[]
    createdAt?: Date
    prompt?: string
    analysisType?: string // For analysis tabs
  }
}

interface SpreadsheetStore {
  headers: string[]
  data: string[][]
  hasData: boolean
  currentTemplate?: TemplateDefinition
  generationMetadata?: GenerationMetadata // Store generation process info
  abortController?: AbortController // For cancelling enrichment
  
  // Project tracking
  currentProject?: ProjectMetadata
  
  
  // Tab management
  tabs: Tab[]
  activeTab: string
  enrichmentStatus: Record<number, EnrichmentStatus>
  columnFormats: Record<string, ColumnFormatPreference>
  columnEnrichmentConfigs: Record<number, ColumnEnrichmentConfig>
  selectedCells: Set<string> // Format: "row-col"
  cellExplanations: Record<string, string> // Format: "row-col" -> explanation
  cellMetadata: Map<string, CellMetadata> // Format: "row-col" -> full process info
  cellAttachments: Map<string, ColumnAttachment[]> // Format: "row-col" -> attachments for that cell
  cellEnrichmentStatus: Map<string, CellEnrichmentStatus> // Format: "row-col" -> enrichment state
  // Selection state
  selectedRows: Set<number>
  selectedColumns: Set<number>
  selectionMode: SelectionMode
  filterCriteria: FilterCriteria[]
  // Clipboard state
  clipboard: { data: string[][]; isCut: boolean } | null
  // Data methods
  setData: (headers: string[], rows: string[][]) => void
  setDataFromTemplate: (template: TemplateDefinition, generationMetadata?: GenerationMetadata, cellMetadataArray?: CellMetadata[]) => void
  updateCell: (rowIndex: number, colIndex: number, value: string) => void
  addColumn: (header: string) => number
  addColumnWithEnrichment: (header: string, config?: Partial<ColumnEnrichmentConfig>) => void
  insertColumnBefore: (index: number, header: string) => void
  insertColumnAfter: (index: number, header: string) => void
  deleteColumn: (index: number) => void
  renameColumn: (index: number, newName: string) => void
  addRow: () => void
  clearData: () => void
  // Enrichment methods
  enrichColumn: (columnIndex: number, prompt: string, contextColumns?: Set<number>) => Promise<void>
  enrichColumnToNew: (sourceColumnIndex: number, newColumnName: string, prompt: string, formatMode?: FormatMode, customFormat?: CustomFormat, contextColumns?: Set<number>, rowLimit?: number) => Promise<void>
  enrichSingleCell: (rowIndex: number, columnIndex: number, prompt?: string, contextColumns?: Set<number>) => Promise<void>
  enrichSelectedCells: (columnIndex: number, selectedRows: Set<number>, prompt?: string, contextColumns?: Set<number>) => Promise<void>
  enrichExistingColumn: (columnIndex: number, scope: 'cell' | 'selected' | 'all', selectedRows?: Set<number>, rowIndex?: number) => Promise<void>
  cancelEnrichment: () => void
  storeColumnEnrichmentConfig: (columnIndex: number, config: Partial<ColumnEnrichmentConfig>) => void
  getColumnEnrichmentConfig: (columnIndex: number) => ColumnEnrichmentConfig | undefined
  // Column attachment methods (legacy - for column-level context)
  addColumnAttachment: (columnIndex: number, attachment: ColumnAttachment) => void
  removeColumnAttachment: (columnIndex: number, attachmentId: string) => void
  getColumnAttachments: (columnIndex: number) => ColumnAttachment[]
  toggleAttachmentContext: (columnIndex: number, useAttachments: boolean) => void
  // Cell attachment methods (new - for cell-specific documents)
  addCellAttachment: (rowIndex: number, columnIndex: number, attachment: ColumnAttachment) => void
  removeCellAttachment: (rowIndex: number, columnIndex: number, attachmentId: string) => void
  getCellAttachments: (rowIndex: number, columnIndex: number) => ColumnAttachment[]
  analyzeData: () => DataAnalysis
  setColumnFormat: (columnName: string, preference: ColumnFormatPreference) => void
  getColumnFormat: (columnName: string) => ColumnFormatPreference | undefined
  // Selection methods
  toggleCellSelection: (rowIndex: number, colIndex: number) => void
  clearCellSelection: () => void
  getSelectedCells: () => Array<{ row: number; col: number }>
  selectCellRange: (startRow: number, startCol: number, endRow: number, endCol: number) => void
  copyCells: () => void
  cutCells: () => void
  pasteCells: (targetRow: number, targetCol: number) => void
  deleteCells: () => void
  insertRowsAbove: (count: number) => void
  insertRowsBelow: (count: number) => void
  exportSelectedCells: () => string
  toggleRowSelection: (rowIndex: number) => void
  toggleColumnSelection: (colIndex: number) => void
  selectAllRows: () => void
  clearSelection: () => void
  setSelectionMode: (mode: SelectionMode) => void
  applyFilter: (filter: FilterCriteria) => void
  removeFilter: (index: number) => void
  getFilteredData: () => { headers: string[]; rows: string[][] }
  getSelectedData: () => { headers: string[]; rows: string[][] }
  // Explanation methods
  setCellExplanation: (rowIndex: number, colIndex: number, explanation: string) => void
  getCellExplanation: (rowIndex: number, colIndex: number) => string | undefined
  setColumnExplanations: (colIndex: number, explanations: string[]) => void
  // Metadata methods
  getCellMetadata: (rowIndex: number, colIndex: number) => CellMetadata | undefined
  getCellEnrichmentStatus: (rowIndex: number, colIndex: number) => CellEnrichmentStatus | undefined
  getGenerationMetadata: () => GenerationMetadata | undefined
  
  // Tab management methods
  addTab: (tab: Tab) => void
  removeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
  getTab: (tabId: string) => Tab | undefined
  updateTab: (tabId: string, updates: Partial<Tab>) => void
  // Undo/Redo
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  
  // Project management
  setCurrentProject: (project: ProjectMetadata) => void
  updateProjectMetadata: (updates: Partial<ProjectMetadata>) => void
  saveProjectToStorage: () => void
  loadProject: (projectId: string) => Promise<boolean>
  
  // Enrichment progress and continuation
  getColumnEnrichmentProgress: (columnIndex: number) => { enriched: number; total: number; percentage: number } | null
  continueColumnEnrichment: (columnIndex: number, rowLimit?: number) => Promise<void>
  rerunColumnEnrichment: (columnIndex: number, rowLimit?: number, updatePrompt?: string) => Promise<void>
  checkForSavedProgress: () => Array<{ key: string; columnName: string; lastRow: number; totalRows: number; timestamp: number }>
  resumeSavedEnrichment: (key: string) => Promise<void>
}

// Create a debounced auto-save function (2 seconds delay)
let debouncedAutosave: ReturnType<typeof debounce> | null = null

// Clean up old autosaves on initialization
function cleanupOldAutosaves() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return
  
  try {
    const keys = []
    const now = Date.now()
    const ONE_DAY = 24 * 60 * 60 * 1000 // 1 day in milliseconds
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('autosave_')) {
        // Extract timestamp from key
        const timestamp = parseInt(key.replace('autosave_', ''))
        if (!isNaN(timestamp) && (now - timestamp) > ONE_DAY) {
          keys.push(key)
        }
      }
    }
    
    // Remove old autosaves
    keys.forEach(key => {
      localStorage.removeItem(key)
      console.log(`[Auto-save] Removed old autosave: ${key}`)
    })
    
    if (keys.length > 0) {
      console.log(`[Auto-save] Cleaned up ${keys.length} old autosaves`)
    }
  } catch (error) {
    console.error('[Auto-save] Error cleaning up old autosaves:', error)
  }
}

// Run cleanup on initialization (client-side only)
if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  cleanupOldAutosaves()
}

export const useSpreadsheetStore = create<SpreadsheetStore>((set, get) => {
  // Initialize the debounced autosave function with proper store reference
  if (!debouncedAutosave) {
    debouncedAutosave = debounce(() => {
      console.log('[Auto-save] Debounced function executing...')
      // Get the current store state directly
      const currentState = get()
      if (currentState && currentState.triggerAutosave) {
        currentState.triggerAutosave()
      } else {
        // Fallback to getting from the store
        const store = useSpreadsheetStore.getState()
        if (store && store.triggerAutosave) {
          store.triggerAutosave()
        }
      }
    }, 2000)
  }

  return {
  headers: [],
  data: [],
  hasData: false,
  currentProject: undefined,
  abortController: undefined,
  enrichmentStatus: {},
  columnFormats: {},
  columnEnrichmentConfigs: {},
  selectedCells: new Set(),
  cellExplanations: {},
  cellMetadata: new Map(),
  cellAttachments: new Map(),
  selectedRows: new Set(),
  selectedColumns: new Set(),
  selectionMode: 'multiple',
  filterCriteria: [],
  clipboard: null,

  // Auto-save configuration
  autosaveEnabled: true,
  autosaveKey: null,
  lastAutosave: null,
  
  // Initialize with data tab
  tabs: [{ id: 'data', type: 'spreadsheet', title: 'Data', permanent: true }],
  activeTab: 'data',

  setData: (headers, rows) => {
    // Validate data integrity
    if (!headers || headers.length === 0) {
      console.error('Invalid headers provided to setData')
      return
    }
    
    // Ensure all rows have consistent column count
    const validatedRows = rows.map(row => {
      const normalizedRow = [...row]
      while (normalizedRow.length < headers.length) {
        normalizedRow.push('')
      }
      return normalizedRow.slice(0, headers.length)
    })
    
    // Log data statistics for debugging
    console.log(`Setting data: ${validatedRows.length} rows × ${headers.length} columns`)
    
    set({
      headers,
      data: validatedRows,
      hasData: true,
      enrichmentStatus: {},
      currentTemplate: undefined,
    })
    
    // Trigger auto-save
    if (debouncedAutosave) {
      console.log('[Auto-save] Triggering after data change')
      debouncedAutosave()
    }
  },

  setDataFromTemplate: (template, generationMetadata, cellMetadataArray?) => {
    // Extract headers from template columns
    const headers = template.columns.map(col => col.name)
    
    // Convert template sample data to array format
    const data = template.sampleData.map(row => 
      headers.map(header => String(row[header] ?? ''))
    )
    
    // Build cell metadata map if provided
    const newCellMetadata = new Map<string, CellMetadata>()
    if (cellMetadataArray && cellMetadataArray.length > 0) {
      data.forEach((row, rowIndex) => {
        headers.forEach((header, colIndex) => {
          if (cellMetadataArray[rowIndex]) {
            const cellKey = `${rowIndex}-${colIndex}`
            newCellMetadata.set(cellKey, cellMetadataArray[rowIndex])
          }
        })
      })
    }

    set({
      headers,
      data,
      hasData: true,
      selectedCells: new Set(),
      cellExplanations: {},
      cellMetadata: newCellMetadata,
      currentTemplate: template,
      enrichmentStatus: {},
      generationMetadata: generationMetadata || undefined,
    })
  },

  updateCell: (rowIndex, colIndex, value) => {
    const state = get()
    const oldValue = state.data[rowIndex]?.[colIndex] || ''
    
    // Track in history
    useHistoryStore.getState().pushHistory({
      type: 'cell_update',
      timestamp: Date.now(),
      data: {
        rowIndex,
        colIndex,
        oldValue,
        newValue: value,
        header: state.headers[colIndex]
      },
      description: `Updated cell at row ${rowIndex + 1}, column "${state.headers[colIndex]}"`
    })
    
    set((state) => {
      const newData = [...state.data]
      newData[rowIndex] = [...newData[rowIndex]]
      newData[rowIndex][colIndex] = value
      return { data: newData }
    })
    
    // Trigger auto-save
    if (debouncedAutosave) {
      console.log('[Auto-save] Triggering after data change')
      debouncedAutosave()
    }
  },

  addColumn: (header) => {
    const state = get()
    const newColumnIndex = state.headers.length
    
    // Track in history
    useHistoryStore.getState().pushHistory({
      type: 'column_add',
      timestamp: Date.now(),
      data: {
        columnIndex: newColumnIndex,
        header,
        previousHeaders: [...state.headers],
        previousData: state.data.map(row => [...row])
      },
      description: `Added column "${header}"`
    })
    
    set({
      headers: [...state.headers, header],
      data: state.data.map((row) => [...row, ""]),
    })
    
    // Trigger auto-save
    if (debouncedAutosave) {
      console.log('[Auto-save] Triggering after data change')
      debouncedAutosave()
    }
    
    return newColumnIndex
  },

  addColumnWithEnrichment: (header, config) =>
    set((state) => {
      const newColumnIndex = state.headers.length
      const newState = {
        headers: [...state.headers, header],
        data: state.data.map((row) => [...row, ""]),
        columnEnrichmentConfigs: config ? {
          ...state.columnEnrichmentConfigs,
          [newColumnIndex]: {
            columnIndex: newColumnIndex,
            columnName: header,
            prompt: config.prompt || "",
            formatMode: config.formatMode || 'strict',
            dataType: config.dataType,
            customFormat: config.customFormat,
            isConfigured: !!config.prompt,
            ...config
          }
        } : state.columnEnrichmentConfigs
      }
      // Trigger auto-save
      if (debouncedAutosave) {
      console.log('[Auto-save] Triggering after data change')
      debouncedAutosave()
    }
      
      return newState
    }),

  insertColumnBefore: (index, header) =>
    set((state) => {
      const newHeaders = [...state.headers]
      newHeaders.splice(index, 0, header)
      
      const newData = state.data.map(row => {
        const newRow = [...row]
        newRow.splice(index, 0, "")
        return newRow
      })
      
      // Shift enrichment configs for columns after the insertion point
      const newConfigs: Record<number, ColumnEnrichmentConfig> = {}
      Object.entries(state.columnEnrichmentConfigs).forEach(([colIndexStr, config]) => {
        const colIndex = parseInt(colIndexStr)
        if (colIndex >= index) {
          newConfigs[colIndex + 1] = { ...config, columnIndex: colIndex + 1 }
        } else {
          newConfigs[colIndex] = config
        }
      })
      
      return {
        headers: newHeaders,
        data: newData,
        columnEnrichmentConfigs: newConfigs
      }
    }),

  insertColumnAfter: (index, header) =>
    set((state) => {
      const insertIndex = index + 1
      const newHeaders = [...state.headers]
      newHeaders.splice(insertIndex, 0, header)
      
      const newData = state.data.map(row => {
        const newRow = [...row]
        newRow.splice(insertIndex, 0, "")
        return newRow
      })
      
      // Shift enrichment configs for columns after the insertion point
      const newConfigs: Record<number, ColumnEnrichmentConfig> = {}
      Object.entries(state.columnEnrichmentConfigs).forEach(([colIndexStr, config]) => {
        const colIndex = parseInt(colIndexStr)
        if (colIndex >= insertIndex) {
          newConfigs[colIndex + 1] = { ...config, columnIndex: colIndex + 1 }
        } else {
          newConfigs[colIndex] = config
        }
      })
      
      return {
        headers: newHeaders,
        data: newData,
        columnEnrichmentConfigs: newConfigs
      }
    }),

  deleteColumn: (index) =>
    set((state) => {
      const newHeaders = state.headers.filter((_, i) => i !== index)
      const newData = state.data.map(row => row.filter((_, i) => i !== index))
      
      // Update enrichment configs - remove deleted column and shift indices
      const newConfigs: Record<number, ColumnEnrichmentConfig> = {}
      Object.entries(state.columnEnrichmentConfigs).forEach(([colIndexStr, config]) => {
        const colIndex = parseInt(colIndexStr)
        if (colIndex < index) {
          newConfigs[colIndex] = config
        } else if (colIndex > index) {
          newConfigs[colIndex - 1] = { ...config, columnIndex: colIndex - 1 }
        }
        // Skip the deleted column (colIndex === index)
      })
      
      return {
        headers: newHeaders,
        data: newData,
        columnEnrichmentConfigs: newConfigs
      }
    }),

  renameColumn: (index, newName) =>
    set((state) => {
      const newHeaders = [...state.headers]
      newHeaders[index] = newName
      
      // Update enrichment config with new column name
      const newConfigs = { ...state.columnEnrichmentConfigs }
      if (newConfigs[index]) {
        newConfigs[index] = { ...newConfigs[index], columnName: newName }
      }
      
      return {
        headers: newHeaders,
        columnEnrichmentConfigs: newConfigs
      }
    }),
  
  addRow: () => {
    set((state) => ({
      data: [...state.data, new Array(state.headers.length).fill('')]
    }))
    // Trigger auto-save
    if (debouncedAutosave) {
      console.log('[Auto-save] Triggering after data change')
      debouncedAutosave()
    }
  },

  clearData: () =>
    set({
      headers: [],
      data: [],
      hasData: false,
      enrichmentStatus: {},
    }),

  enrichColumn: async (columnIndex, prompt, contextColumns) => {
    const { data, headers, columnEnrichmentConfigs, getCellAttachments } = get()
    // Process many rows in parallel - adjust based on API rate limits
    // Process ALL rows simultaneously for maximum speed
    // Adjust these if you hit rate limits
    // Use dynamic configuration based on dataset size
    const config = getOptimalConfig(data.length)
    const BATCH_SIZE = config.BATCH_SIZE
    const MAX_CONCURRENT = config.MAX_CONCURRENT

    // Extract the original prompt without format instructions
    let originalPrompt = prompt
    const formatPatterns = [
      /\n\nIMPORTANT: Return ONLY the requested data value.*$/,
      /\n\nIMPORTANT: .*$/,
      /\n\[Expected type: [^\]]+\]/g,
      /\n\[Context columns: [^\]]+\]/g,
      /\n\[Model: [^\]]+\]/g,
      /\n\[Format mode: [^\]]+\]/g
    ]
    
    formatPatterns.forEach(pattern => {
      originalPrompt = originalPrompt.replace(pattern, '')
    })
    originalPrompt = originalPrompt.trim()

    // Update column config with the original prompt if not already set
    let columnConfig = columnEnrichmentConfigs[columnIndex]
    if (!columnConfig?.prompt) {
      set((state) => ({
        columnEnrichmentConfigs: {
          ...state.columnEnrichmentConfigs,
          [columnIndex]: {
            ...state.columnEnrichmentConfigs[columnIndex],
            columnIndex,
            columnName: headers[columnIndex],
            prompt: originalPrompt,
            fullPrompt: prompt,
            isConfigured: true,
            contextColumns
          }
        }
      }))
      // Get the updated config
      columnConfig = get().columnEnrichmentConfigs[columnIndex]
    }

    // Set enrichment status
    set((state) => ({
      enrichmentStatus: {
        ...state.enrichmentStatus,
        [columnIndex]: { enriching: true, prompt, currentRow: 0, totalRows: data.length },
      },
    }))

    // Show toast notification with enrichment progress
    const columnName = headers[columnIndex]
    let cancelled = false
    const toastId = toast.loading(
      `Starting parallel enrichment for column "${columnName}"...`,
      {
        description: `Processing ALL ${data.length} rows simultaneously for maximum speed!`,
        duration: Infinity,
        action: {
          label: 'Stop',
          onClick: () => {
            cancelled = true
            toast.info('Stopping enrichment...', { id: toastId })
          }
        },
        style: {
          minWidth: '400px'
        }
      }
    )

    try {
      // Process rows in batches for concurrent execution
      for (let batchStart = 0; batchStart < data.length; batchStart += BATCH_SIZE) {
        // Check if cancelled
        if (cancelled) {
          toast.info(`Enrichment cancelled for column "${columnName}"`, { 
            id: toastId,
            duration: 3000 
          })
          break
        }

        const batchEnd = Math.min(batchStart + BATCH_SIZE, data.length)
        const batchPromises = []

        // Update current batch being processed
        set((state) => ({
          enrichmentStatus: {
            ...state.enrichmentStatus,
            [columnIndex]: { 
              ...state.enrichmentStatus[columnIndex], 
              currentRow: batchStart,
              progress: Math.round((batchStart / data.length) * 100)
            },
          },
        }))

        // Update toast with progress
        toast.loading(
          `Processing ${Math.min(batchEnd - batchStart, data.length - batchStart)} rows in parallel...`,
          {
            id: toastId,
            description: `Column: ${columnName} • Progress: ${Math.round((batchStart / data.length) * 100)}% • Batch: ${batchStart + 1}-${batchEnd} of ${data.length}`,
            action: {
              label: 'Stop',
              onClick: () => {
                cancelled = true
                toast.info('Stopping enrichment...', { id: toastId })
              }
            },
            style: {
              minWidth: '400px'
            }
          }
        )

        // Create promises for each row in the batch
        for (let rowIndex = batchStart; rowIndex < batchEnd; rowIndex++) {
          const processRow = async () => {
            // Create row context with optional column filtering
            const rowContext = {}
            if (contextColumns && contextColumns.size > 0) {
              // Use only selected context columns
              contextColumns.forEach(colIndex => {
                const header = headers[colIndex]
                if (header && data[rowIndex][colIndex]) {
                  rowContext[header] = data[rowIndex][colIndex]
                }
              })
            } else {
              // Use all columns (backward compatibility)
              headers.forEach((header, colIndex) => {
                if (header && data[rowIndex][colIndex]) {
                  rowContext[header] = data[rowIndex][colIndex]
                }
              })
            }
            
            // Get attachment context for this specific row
            let attachmentContext = ""
            const cellAttachments = getCellAttachments(rowIndex, columnIndex)
            
            // Prioritize cell attachments, fall back to column attachments
            if (cellAttachments.length > 0) {
              attachmentContext = prepareAttachmentContext(cellAttachments)
            } else if (columnConfig?.useAttachmentsAsContext && columnConfig.attachments) {
              attachmentContext = prepareAttachmentContext(columnConfig.attachments)
            }

            const currentValue = data[rowIndex][columnIndex] || ""
            const result = await enrichCellWithContext(rowContext, currentValue, prompt, headers, undefined, attachmentContext)
            
            return { rowIndex, result }
          }

          batchPromises.push(processRow())
        }

        // Wait for all rows in the batch to complete
        const batchResults = await Promise.all(batchPromises)

        // Update all cells in the batch
        set((state) => {
          const newData = [...state.data]
          const newMetadata = new Map(state.cellMetadata)

          batchResults.forEach(({ rowIndex, result }) => {
            newData[rowIndex] = [...newData[rowIndex]]
            newData[rowIndex][columnIndex] = result.value

            if (result.process) {
              const cellKey = `${rowIndex}-${columnIndex}`
              newMetadata.set(cellKey, {
                query: result.process.query,
                response: result.process.response,
                citations: result.process.citations,
                timestamp: result.process.timestamp,
                isEnriched: true,
                provider: result.process.provider,
                model: result.process.model,
                confidence: result.process.confidence,
                status: result.process.status,
                verification: result.process.verification,
                entity: result.process.entity,
                routerType: result.process.routerType,
                estimatedCost: result.process.estimatedCost
              })
            }
          })

          return { 
            data: newData,
            cellMetadata: newMetadata
          }
        })

        // Small delay between batches to prevent overwhelming the API
        if (batchEnd < data.length) {
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
      }

      // Show success toast only if not cancelled
      if (!cancelled) {
        toast.success(
          `Successfully enriched column "${columnName}"`,
          {
            id: toastId,
            description: `Processed ${data.length} rows`,
            duration: 5000,
            style: {
              minWidth: '400px'
            }
          }
        )
      }
    } catch (error) {
      console.error('[Enrichment] Failed to enrich column:', error)
      
      // Store error in enrichment status for UI feedback
      set((state) => ({
        enrichmentStatus: {
          ...state.enrichmentStatus,
          [columnIndex]: {
            enriching: false,
            error: error instanceof Error ? error.message : 'Enrichment failed',
            prompt,
            currentRow: 0,
            totalRows: data.length
          }
        }
      }))
      
      // Show error toast
      toast.error(
        `Failed to enrich column "${columnName}"`,
        {
          id: toastId,
          description: error instanceof Error ? error.message : 'Unknown error',
          duration: 7000,
          style: {
            minWidth: '350px'
          }
        }
      )
    } finally {
      // Clear enrichment status completely with a small delay to ensure UI updates
      // But only if there's no error (errors should persist for user visibility)
      setTimeout(() => {
        set((state) => {
          const currentStatus = state.enrichmentStatus[columnIndex]
          // Only clear if not an error state
          if (!currentStatus?.error) {
            return {
              enrichmentStatus: {
                ...state.enrichmentStatus,
                [columnIndex]: undefined  // Clear entirely to ensure UI updates
              }
            }
          }
          return state // Keep error state visible
        })
      }, 100) // Small delay to ensure React properly updates
      
      // Trigger auto-save after enrichment
      if (debouncedAutosave) {
        console.log('[Auto-save] Triggering after enrichment completion')
        debouncedAutosave()
      }
    }
  },

  enrichSingleCell: async (rowIndex, columnIndex, prompt, contextColumns) => {
    const { data, headers, columnEnrichmentConfigs, getCellAttachments } = get()

    // Use provided prompt or get from column config, or fallback to column header
    let enrichmentPrompt = prompt || columnEnrichmentConfigs[columnIndex]?.prompt

    // If still no prompt, use the column header as a fallback
    if (!enrichmentPrompt) {
      const columnHeader = headers[columnIndex]
      if (columnHeader) {
        // Create a smart prompt based on the column header
        enrichmentPrompt = `Find the ${columnHeader} for this company/entity`
        console.log(`Using column header as fallback prompt: ${enrichmentPrompt}`)
      } else {
        // No prompt available at all
        console.warn('No prompt available for enrichment')
        return
      }
    }

    // Get both cell and column attachment context
    let attachmentContext = ""
    const cellAttachments = getCellAttachments(rowIndex, columnIndex)
    const columnConfig = columnEnrichmentConfigs[columnIndex]
    
    // Prioritize cell attachments, fall back to column attachments
    if (cellAttachments.length > 0) {
      attachmentContext = prepareAttachmentContext(cellAttachments)
    } else if (columnConfig?.useAttachmentsAsContext && columnConfig.attachments) {
      attachmentContext = prepareAttachmentContext(columnConfig.attachments)
    }

    // Set enrichment status
    set((state) => ({
      enrichmentStatus: {
        ...state.enrichmentStatus,
        [columnIndex]: { enriching: true, prompt: enrichmentPrompt, currentRow: rowIndex },
      },
    }))

    try {
      // Create row context with optional column filtering
      const rowContext = {}
      if (contextColumns && contextColumns.size > 0) {
        // Use only selected context columns
        contextColumns.forEach(colIndex => {
          const header = headers[colIndex]
          if (header && data[rowIndex][colIndex]) {
            rowContext[header] = data[rowIndex][colIndex]
          }
        })
      } else {
        // Use all columns (backward compatibility)
        headers.forEach((header, colIndex) => {
          if (header && data[rowIndex][colIndex]) {
            rowContext[header] = data[rowIndex][colIndex]
          }
        })
      }

      const primaryValue = data[rowIndex][columnIndex] || ""
      const result = await enrichCellWithContext(rowContext, primaryValue, enrichmentPrompt, headers, undefined, attachmentContext)

      // Update the cell and metadata
      set((state) => {
        const newData = [...state.data]
        newData[rowIndex] = [...newData[rowIndex]]
        newData[rowIndex][columnIndex] = result.value
        
        // Store cell metadata if process information is available
        const updates: any = { data: newData }
        if (result.process) {
          const cellKey = `${rowIndex}-${columnIndex}`
          const newMetadata = new Map(state.cellMetadata)
          newMetadata.set(cellKey, {
            query: result.process.query,
            response: result.process.response,
            citations: result.process.citations,
            timestamp: result.process.timestamp,
            isEnriched: true,
            provider: result.process.provider,
            model: result.process.model,
            confidence: result.process.confidence,
            status: result.process.status,
            verification: result.process.verification,
            entity: result.process.entity,
            routerType: result.process.routerType,
            estimatedCost: result.process.estimatedCost
          })
          updates.cellMetadata = newMetadata
        }
        
        return updates
      })
    } catch (error) {
      // Single cell enrichment failed
    } finally {
      // Clear enrichment status completely with a small delay to ensure UI updates
      setTimeout(() => {
        set((state) => ({
          enrichmentStatus: {
            ...state.enrichmentStatus,
            [columnIndex]: undefined  // Clear entirely to ensure UI updates
          },
        }))
      }, 100) // Small delay to ensure React properly updates
      
      // Trigger auto-save after enrichment
      if (debouncedAutosave) {
        console.log('[Auto-save] Triggering after enrichment completion')
        debouncedAutosave()
      }
    }
  },

  enrichSelectedCells: async (columnIndex, selectedRows, prompt, contextColumns) => {
    const { data, headers, columnEnrichmentConfigs } = get()

    // Use provided prompt or get from column config, or fallback to column header
    let enrichmentPrompt = prompt || columnEnrichmentConfigs[columnIndex]?.prompt

    // If still no prompt, use the column header as a fallback
    if (!enrichmentPrompt) {
      const columnHeader = headers[columnIndex]
      if (columnHeader) {
        // Create a smart prompt based on the column header
        enrichmentPrompt = `Find the ${columnHeader} for this company/entity`
        console.log(`Using column header as fallback prompt: ${enrichmentPrompt}`)
      } else {
        // No prompt available at all
        console.warn('No prompt available for enrichment')
        return
      }
    }

    // Get attachment context if enabled for this column
    let attachmentContext = ""
    const config = columnEnrichmentConfigs[columnIndex]
    if (config?.useAttachmentsAsContext && config.attachments) {
      attachmentContext = prepareAttachmentContext(config.attachments)
    }

    // Set enrichment status
    set((state) => ({
      enrichmentStatus: {
        ...state.enrichmentStatus,
        [columnIndex]: { enriching: true, prompt: enrichmentPrompt, currentRow: 0 },
      },
    }))

    try {
      // Process selected rows
      const rowsToProcess = Array.from(selectedRows).sort((a, b) => a - b)
      
      for (const rowIndex of rowsToProcess) {
        // Update current row being processed
        set((state) => ({
          enrichmentStatus: {
            ...state.enrichmentStatus,
            [columnIndex]: { ...state.enrichmentStatus[columnIndex], currentRow: rowIndex },
          },
        }))

        // Create row context with optional column filtering
        const rowContext = {}
        if (contextColumns && contextColumns.size > 0) {
          // Use only selected context columns
          contextColumns.forEach(colIndex => {
            const header = headers[colIndex]
            if (header && data[rowIndex][colIndex]) {
              rowContext[header] = data[rowIndex][colIndex]
            }
          })
        } else {
          // Use all columns (backward compatibility)
          headers.forEach((header, colIndex) => {
            if (header && data[rowIndex][colIndex]) {
              rowContext[header] = data[rowIndex][colIndex]
            }
          })
        }

        const primaryValue = data[rowIndex][columnIndex] || ""
        const result = await enrichCellWithContext(rowContext, primaryValue, enrichmentPrompt, headers, undefined, attachmentContext)
        const enrichedValue = result.value

        // Update the cell and metadata
        set((state) => {
          const newData = [...state.data]
          newData[rowIndex] = [...newData[rowIndex]]
          newData[rowIndex][columnIndex] = enrichedValue
          
          const updates: any = { data: newData }
          if (result.process) {
            const cellKey = `${rowIndex}-${columnIndex}`
            const newMetadata = new Map(state.cellMetadata)
            newMetadata.set(cellKey, {
              query: result.process.query,
              response: result.process.response,
              citations: result.process.citations,
              timestamp: result.process.timestamp,
              isEnriched: true,
              provider: result.process.provider,
              model: result.process.model,
              confidence: result.process.confidence,
              status: result.process.status,
              verification: result.process.verification,
              entity: result.process.entity,
              routerType: result.process.routerType,
              estimatedCost: result.process.estimatedCost
            })
            updates.cellMetadata = newMetadata
          }
          
          return updates
        })

        // Small delay to show progress
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
    } catch (error) {
      // Selected cells enrichment failed
    } finally {
      // Clear enrichment status completely with a small delay to ensure UI updates
      setTimeout(() => {
        set((state) => ({
          enrichmentStatus: {
            ...state.enrichmentStatus,
            [columnIndex]: undefined  // Clear entirely to ensure UI updates
          },
        }))
      }, 100) // Small delay to ensure React properly updates
      
      // Trigger auto-save after enrichment
      if (debouncedAutosave) {
        console.log('[Auto-save] Triggering after enrichment completion')
        debouncedAutosave()
      }
    }
  },

  enrichExistingColumn: async (columnIndex, scope, selectedRows, rowIndex) => {
    const { enrichColumn, enrichSingleCell, enrichSelectedCells, columnEnrichmentConfigs, headers } = get()
    const config = columnEnrichmentConfigs[columnIndex]

    // Get prompt from config or use column header as fallback
    let promptToUse = config?.prompt
    if (!promptToUse) {
      const columnHeader = headers[columnIndex]
      if (columnHeader) {
        promptToUse = `Find the ${columnHeader} for this company/entity`
        console.log(`Using column header as fallback prompt: ${promptToUse}`)
      } else {
        // No prompt available
        console.warn('No prompt available for enrichment')
        return
      }
    }

    switch (scope) {
      case 'cell':
        if (rowIndex !== undefined) {
          await enrichSingleCell(rowIndex, columnIndex, promptToUse)
        }
        break
      case 'selected':
        if (selectedRows && selectedRows.size > 0) {
          await enrichSelectedCells(columnIndex, selectedRows, promptToUse)
        }
        break
      case 'all':
        await enrichColumn(columnIndex, promptToUse)
        break
    }
  },

  cancelEnrichment: () => {
    const { abortController } = get()
    if (abortController) {
      abortController.abort()
      set({ abortController: undefined })
    }
    // Clear all enrichment statuses
    set({ enrichmentStatus: {} })
  },

  storeColumnEnrichmentConfig: (columnIndex, config) =>
    set((state) => ({
      columnEnrichmentConfigs: {
        ...state.columnEnrichmentConfigs,
        [columnIndex]: {
          columnIndex,
          columnName: state.headers[columnIndex] || "",
          prompt: "",
          formatMode: 'strict' as FormatMode,
          ...state.columnEnrichmentConfigs[columnIndex],
          ...config,
          isConfigured: !!config.prompt
        }
      }
    })),

  getColumnEnrichmentConfig: (columnIndex) => {
    const { columnEnrichmentConfigs } = get()
    return columnEnrichmentConfigs[columnIndex]
  },

  // Attachment methods implementation
  addColumnAttachment: (columnIndex, attachment) =>
    set((state) => {
      const config = state.columnEnrichmentConfigs[columnIndex] || {
        columnIndex,
        columnName: state.headers[columnIndex],
        prompt: '',
        formatMode: 'strict' as FormatMode,
        isConfigured: false,
        attachments: []
      }
      
      return {
        columnEnrichmentConfigs: {
          ...state.columnEnrichmentConfigs,
          [columnIndex]: {
            ...config,
            attachments: [...(config.attachments || []), attachment]
          }
        }
      }
    }),

  removeColumnAttachment: (columnIndex, attachmentId) =>
    set((state) => {
      const config = state.columnEnrichmentConfigs[columnIndex]
      if (!config || !config.attachments) return state
      
      return {
        columnEnrichmentConfigs: {
          ...state.columnEnrichmentConfigs,
          [columnIndex]: {
            ...config,
            attachments: config.attachments.filter(a => a.id !== attachmentId)
          }
        }
      }
    }),

  getColumnAttachments: (columnIndex) => {
    const { columnEnrichmentConfigs } = get()
    const config = columnEnrichmentConfigs[columnIndex]
    return config?.attachments || []
  },

  toggleAttachmentContext: (columnIndex, useAttachments) =>
    set((state) => {
      const config = state.columnEnrichmentConfigs[columnIndex]
      if (!config) return state
      
      return {
        columnEnrichmentConfigs: {
          ...state.columnEnrichmentConfigs,
          [columnIndex]: {
            ...config,
            useAttachmentsAsContext: useAttachments
          }
        }
      }
    }),

  // Cell attachment methods implementation
  addCellAttachment: (rowIndex, columnIndex, attachment) =>
    set((state) => {
      const cellKey = `${rowIndex}-${columnIndex}`
      const currentAttachments = state.cellAttachments.get(cellKey) || []
      const newMap = new Map(state.cellAttachments)
      newMap.set(cellKey, [...currentAttachments, attachment])
      return { cellAttachments: newMap }
    }),

  removeCellAttachment: (rowIndex, columnIndex, attachmentId) =>
    set((state) => {
      const cellKey = `${rowIndex}-${columnIndex}`
      const currentAttachments = state.cellAttachments.get(cellKey) || []
      const filtered = currentAttachments.filter(a => a.id !== attachmentId)
      const newMap = new Map(state.cellAttachments)
      
      if (filtered.length === 0) {
        newMap.delete(cellKey)
      } else {
        newMap.set(cellKey, filtered)
      }
      
      return { cellAttachments: newMap }
    }),

  getCellAttachments: (rowIndex, columnIndex) => {
    const { cellAttachments } = get()
    const cellKey = `${rowIndex}-${columnIndex}`
    return cellAttachments.get(cellKey) || []
  },

  enrichColumnToNew: async (sourceColumnIndex, newColumnName, prompt, formatMode, customFormat, contextColumns, rowLimit) => {
    const { data, addColumn, columnEnrichmentConfigs } = get()

    // Create abort controller for this enrichment
    const abortController = new AbortController()
    set({ abortController })

    // First, add the new column
    addColumn(newColumnName)
    
    // Get the updated headers after adding the column
    const { headers } = get()
    const newColumnIndex = headers.length - 1 // The index of the newly added column

    // Create a unique key for this enrichment job
    const enrichmentKey = `enrichment_${newColumnName}_${Date.now()}`
    
    // Try to load saved progress from localStorage
    const savedProgress = localStorage.getItem(enrichmentKey)
    let savedState = null
    if (savedProgress) {
      try {
        savedState = JSON.parse(savedProgress)
        console.log(`Found saved progress for ${newColumnName}: Row ${savedState.lastEnrichedRow + 1} of ${savedState.totalRows}`)
      } catch (e) {
        console.error('Failed to parse saved progress:', e)
      }
    }

    // Get existing config or create new one (prioritize saved state)
    const existingConfig = savedState || columnEnrichmentConfigs[newColumnIndex]
    const startRow = existingConfig?.lastEnrichedRow ? (existingConfig.lastEnrichedRow + 1) : 0
    const enrichedRows = new Set<number>(existingConfig?.enrichedRows || [])
    
    // Determine how many rows to process
    const totalDataRows = data.length
    const remainingRows = totalDataRows - startRow
    const rowsToProcess = rowLimit ? Math.min(rowLimit, remainingRows) : remainingRows
    const endRow = startRow + rowsToProcess
    
    console.log(`Enriching rows ${startRow} to ${endRow - 1} for column "${newColumnName}" (${rowsToProcess} rows, total: ${totalDataRows})`)

    // Extract the original prompt without format instructions
    let originalPrompt = prompt
    // Remove format instructions that were added
    const formatPatterns = [
      /\n\nIMPORTANT: Return ONLY the requested data value.*$/,
      /\n\nIMPORTANT: .*$/,
      /\n\[Expected type: [^\]]+\]/g,
      /\n\[Context columns: [^\]]+\]/g,
      /\n\[Model: [^\]]+\]/g,
      /\n\[Format mode: [^\]]+\]/g
    ]
    
    formatPatterns.forEach(pattern => {
      originalPrompt = originalPrompt.replace(pattern, '')
    })
    originalPrompt = originalPrompt.trim()

    // Update enrichment config with progress tracking
    set((state) => ({
      columnEnrichmentConfigs: {
        ...state.columnEnrichmentConfigs,
        [newColumnIndex]: {
          ...state.columnEnrichmentConfigs[newColumnIndex],
          columnIndex: newColumnIndex,
          columnName: newColumnName,
          prompt: originalPrompt, // Store the clean prompt
          fullPrompt: prompt, // Store the full prompt for actual enrichment
          formatMode: formatMode || 'strict',
          customFormat,
          isConfigured: true,
          contextColumns,
          enrichedRows,
          totalRows: totalDataRows,
          lastEnrichedRow: startRow - 1,
          // Store the enrichment range settings
          enrichmentRange: rowLimit ? 'first' : 'all',
          firstN: rowLimit || undefined,
        }
      },
      enrichmentStatus: {
        ...state.enrichmentStatus,
        [newColumnIndex]: { 
          enriching: true, 
          prompt, 
          currentRow: startRow, 
          totalRows: endRow,
          state: 'enriching'
        },
      },
    }))

    try {
      // First, mark all cells as pending
      const pendingCells = new Map(get().cellEnrichmentStatus)
      for (let i = 0; i < rowsToProcess; i++) {
        const cellKey = `${i}-${newColumnIndex}`
        pendingCells.set(cellKey, { 
          state: 'pending' as CellEnrichmentState, 
          queuePosition: i + 1 
        })
      }
      set({ cellEnrichmentStatus: pendingCells })

      // Process rows in parallel batches for massive speed improvement
      // Use configuration for optimal performance based on dataset size
      const config = getOptimalConfig(rowsToProcess)
      const BATCH_SIZE = config.BATCH_SIZE
      const MAX_CONCURRENT = config.MAX_CONCURRENT
      const BATCH_DELAY = config.BATCH_DELAY || ENRICHMENT_CONFIG.BATCH_DELAY

      console.log(`[Parallel Enrichment] Processing ${rowsToProcess} rows in batches of ${BATCH_SIZE}`)

      // Create a semaphore to limit concurrent requests
      let activeRequests = 0
      const requestQueue: (() => Promise<void>)[] = []

      const executeWithLimit = async (fn: () => Promise<void>) => {
        while (activeRequests >= MAX_CONCURRENT) {
          await new Promise(resolve => setTimeout(resolve, 50))
        }
        activeRequests++
        try {
          await fn()
        } finally {
          activeRequests--
        }
      }

      // Process all rows in parallel batches
      for (let batchStart = startRow; batchStart < endRow; batchStart += BATCH_SIZE) {
        const batchEnd = Math.min(batchStart + BATCH_SIZE, endRow)
        const batchPromises: Promise<void>[] = []

        console.log(`[Parallel Enrichment] Starting batch ${Math.floor((batchStart - startRow) / BATCH_SIZE) + 1}: rows ${batchStart}-${batchEnd - 1}`)

        // Check if enrichment was cancelled
        if (abortController.signal.aborted) {
          console.log('Enrichment cancelled by user')
          break
        }

        // Update enrichment status for batch
        set((state) => ({
          enrichmentStatus: {
            ...state.enrichmentStatus,
            [newColumnIndex]: {
              ...state.enrichmentStatus[newColumnIndex],
              currentRow: batchStart,
              progress: Math.round(((batchStart - startRow) / rowsToProcess) * 100)
            },
          }
        }))

        // Create promises for each row in the batch
        for (let rowIndex = batchStart; rowIndex < batchEnd; rowIndex++) {
          // Skip if this row was already enriched
          if (enrichedRows.has(rowIndex)) {
            console.log(`Skipping row ${rowIndex} - already enriched`)
            continue
          }

          const processRow = async () => {
            // Update cell status to loading
            const cellKey = `${rowIndex}-${newColumnIndex}`
            set((state) => {
              const newStatus = new Map(state.cellEnrichmentStatus)
              newStatus.set(cellKey, { state: 'loading' as CellEnrichmentState })
              return {
                cellEnrichmentStatus: newStatus
              }
            })

            // Create row context with optional column filtering
            const rowContext = {}
            if (contextColumns && contextColumns.size > 0) {
              // Use only selected context columns
              contextColumns.forEach(colIndex => {
                const header = headers[colIndex]
                if (header && data[rowIndex][colIndex]) {
                  rowContext[header] = data[rowIndex][colIndex]
                }
              })
            } else {
              // Use all columns (backward compatibility)
              headers.forEach((header, colIndex) => {
                if (header && data[rowIndex][colIndex]) {
                  rowContext[header] = data[rowIndex][colIndex]
                }
              })
            }

            // Get primary value from source column if specified
            const primaryValue = sourceColumnIndex >= 0 ? data[rowIndex][sourceColumnIndex] : ""

            try {
              const result = await enrichCellWithContext(rowContext, primaryValue, prompt, headers, customFormat)
              const enrichedValue = result.value

              // Update the new column with enriched value and metadata
              enrichedRows.add(rowIndex)
              set((state) => {
                const newData = [...state.data]
                newData[rowIndex] = [...newData[rowIndex]]
                newData[rowIndex][newColumnIndex] = enrichedValue

                const cellKey = `${rowIndex}-${newColumnIndex}`
                const updates: any = { data: newData }

                // Update cell enrichment status to completed
                const newEnrichmentStatus = new Map(state.cellEnrichmentStatus)
                newEnrichmentStatus.set(cellKey, { state: 'completed' as CellEnrichmentState })
                updates.cellEnrichmentStatus = newEnrichmentStatus

                if (result.process) {
                  const newMetadata = new Map(state.cellMetadata)
                  newMetadata.set(cellKey, {
                    query: result.process.query,
                    response: result.process.response,
                    citations: result.process.citations,
                    timestamp: result.process.timestamp,
                    isEnriched: true,
                    provider: result.process.provider,
                    model: result.process.model,
                    confidence: result.process.confidence,
                    status: result.process.status,
                    verification: result.process.verification,
                    entity: result.process.entity,
                    routerType: result.process.routerType,
                    estimatedCost: result.process.estimatedCost
                  })
                  updates.cellMetadata = newMetadata
                }

                // Update column config with progress
                updates.columnEnrichmentConfigs = {
                  ...state.columnEnrichmentConfigs,
                  [newColumnIndex]: {
                    ...state.columnEnrichmentConfigs[newColumnIndex],
                    enrichedRows,
                    lastEnrichedRow: rowIndex,
                  }
                }

                return updates
              })

              // Save progress to localStorage after each successful row
              const progressState = {
                columnName: newColumnName,
                lastEnrichedRow: rowIndex,
                enrichedRows: Array.from(enrichedRows),
                totalRows: totalDataRows,
                prompt: originalPrompt,
                fullPrompt: prompt,
                formatMode,
                customFormat,
                contextColumns: contextColumns ? Array.from(contextColumns) : undefined,
                timestamp: Date.now()
              }
              localStorage.setItem(enrichmentKey, JSON.stringify(progressState))

            } catch (error) {
              console.error(`[Parallel Enrichment] Error processing row ${rowIndex}:`, error)
              // Mark cell as error
              const cellKey = `${rowIndex}-${newColumnIndex}`
              set((state) => {
                const newEnrichmentStatus = new Map(state.cellEnrichmentStatus)
                newEnrichmentStatus.set(cellKey, {
                  state: 'error' as CellEnrichmentState,
                  error: error instanceof Error ? error.message : 'Enrichment failed'
                })
                return { cellEnrichmentStatus: newEnrichmentStatus }
              })
            }
          }

          // Add the promise to execute with rate limiting
          batchPromises.push(executeWithLimit(processRow))
        }

        // Wait for all rows in this batch to complete
        console.log(`[Parallel Enrichment] Processing batch with ${batchPromises.length} concurrent requests`)
        await Promise.all(batchPromises)
        console.log(`[Parallel Enrichment] Batch completed: rows ${batchStart}-${batchEnd - 1}`)

        // Small delay between batches to prevent overwhelming the API
        if (batchEnd < endRow) {
          await new Promise(resolve => setTimeout(resolve, BATCH_DELAY))
        }
      }

      // Clear saved progress after successful completion
      localStorage.removeItem(enrichmentKey)
      console.log(`[Parallel Enrichment] Enrichment completed for ${newColumnName}, clearing saved progress`)

    } finally {
      // Clear enrichment status completely with a small delay to ensure UI updates
      setTimeout(() => {
        set((state) => ({
          enrichmentStatus: {
            ...state.enrichmentStatus,
            [newColumnIndex]: undefined  // Clear entirely to ensure UI updates
          },
          abortController: undefined,
        }))
      }, 100) // Small delay to ensure React properly updates
      
      // Trigger auto-save after column enrichment
      if (debouncedAutosave) {
        console.log('[Auto-save] Triggering after column enrichment completion')
        debouncedAutosave()
      }
    }
  },

  analyzeData: () => {
    const { headers, data } = get()
    
    if (!data.length || !headers.length) {
      return {
        totalRows: 0,
        totalColumns: 0,
        overallCompleteness: 0,
        columnAnalyses: [],
        enrichmentSuggestions: [],
        insights: []
      }
    }

    const columnAnalyses: ColumnAnalysis[] = []
    let totalFilledCells = 0
    let totalCells = 0

    // Analyze each column
    headers.forEach((header, colIndex) => {
      const columnData = data.map(row => row[colIndex] || "")
      const filledCells = columnData.filter(cell => cell.trim() !== "").length
      const emptyCells = columnData.length - filledCells
      
      // Detect data types
      const dataTypes = {
        emails: 0,
        urls: 0,
        numbers: 0,
        dates: 0,
        text: 0
      }

      columnData.forEach(cell => {
        if (!cell) return
        
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cell)) {
          dataTypes.emails++
        } else if (/^https?:\/\//.test(cell) || /^www\./.test(cell)) {
          dataTypes.urls++
        } else if (/^\d{4}-\d{2}-\d{2}/.test(cell) || /^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(cell)) {
          dataTypes.dates++
        } else if (/^[\d,.$]+$/.test(cell.replace(/[$,]/g, ''))) {
          dataTypes.numbers++
        } else {
          dataTypes.text++
        }
      })

      // Find unique values and most common
      const valueCount = new Map<string, number>()
      columnData.forEach(cell => {
        if (cell) {
          valueCount.set(cell, (valueCount.get(cell) || 0) + 1)
        }
      })

      const mostCommon = Array.from(valueCount.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([value, count]) => ({ value, count }))

      columnAnalyses.push({
        columnName: header,
        columnIndex: colIndex,
        totalCells: columnData.length,
        filledCells,
        emptyCells,
        completeness: Math.round((filledCells / columnData.length) * 100),
        dataTypes,
        uniqueValues: valueCount.size,
        mostCommon
      })

      totalFilledCells += filledCells
      totalCells += columnData.length
    })

    // Generate enrichment suggestions
    const enrichmentSuggestions: string[] = []
    
    columnAnalyses.forEach(analysis => {
      if (analysis.completeness < 30) {
        if (analysis.columnName.toLowerCase().includes('email')) {
          enrichmentSuggestions.push(`Enrich "${analysis.columnName}" column to find email addresses`)
        } else if (analysis.columnName.toLowerCase().includes('website') || analysis.columnName.toLowerCase().includes('url')) {
          enrichmentSuggestions.push(`Enrich "${analysis.columnName}" column to find websites`)
        } else if (analysis.emptyCells > 0) {
          enrichmentSuggestions.push(`Fill empty cells in "${analysis.columnName}" column (${analysis.emptyCells} empty)`)
        }
      }
    })

    // Generate insights
    const insights: string[] = []
    
    const overallCompleteness = Math.round((totalFilledCells / totalCells) * 100)
    
    if (overallCompleteness < 50) {
      insights.push(`Your data is ${overallCompleteness}% complete. Consider enriching empty columns.`)
    } else if (overallCompleteness < 80) {
      insights.push(`Good progress! Your data is ${overallCompleteness}% complete.`)
    } else {
      insights.push(`Excellent! Your data is ${overallCompleteness}% complete.`)
    }

    // Check for email columns
    const emailColumns = columnAnalyses.filter(col => 
      col.columnName.toLowerCase().includes('email') && col.completeness < 50
    )
    if (emailColumns.length > 0) {
      insights.push(`${emailColumns.length} email column(s) need enrichment`)
    }

    // Check for URL columns
    const urlColumns = columnAnalyses.filter(col => 
      (col.columnName.toLowerCase().includes('website') || col.columnName.toLowerCase().includes('url')) 
      && col.completeness < 50
    )
    if (urlColumns.length > 0) {
      insights.push(`${urlColumns.length} website column(s) need enrichment`)
    }

    // Check for columns with high uniqueness
    columnAnalyses.forEach(col => {
      if (col.uniqueValues === col.filledCells && col.filledCells > 5) {
        insights.push(`"${col.columnName}" contains all unique values - good for identification`)
      }
    })

    return {
      totalRows: data.length,
      totalColumns: headers.length,
      overallCompleteness,
      columnAnalyses,
      enrichmentSuggestions,
      insights
    }
  },

  setColumnFormat: (columnName, preference) =>
    set((state) => ({
      columnFormats: {
        ...state.columnFormats,
        [columnName]: preference
      }
    })),

  getColumnFormat: (columnName) => {
    const { columnFormats } = get()
    return columnFormats[columnName]
  },

  // Cell selection methods
  toggleCellSelection: (rowIndex, colIndex) =>
    set((state) => {
      const cellKey = `${rowIndex}-${colIndex}`
      const newSelectedCells = new Set(state.selectedCells)
      if (newSelectedCells.has(cellKey)) {
        newSelectedCells.delete(cellKey)
      } else {
        newSelectedCells.add(cellKey)
      }
      return { selectedCells: newSelectedCells }
    }),

  clearCellSelection: () =>
    set({ selectedCells: new Set() }),

  getSelectedCells: () => {
    const { selectedCells } = get()
    return Array.from(selectedCells).map(cellKey => {
      const [row, col] = cellKey.split('-').map(Number)
      return { row, col }
    })
  },

  // Selection methods
  toggleRowSelection: (rowIndex) =>
    set((state) => {
      const newSelectedRows = new Set(state.selectedRows)
      if (newSelectedRows.has(rowIndex)) {
        newSelectedRows.delete(rowIndex)
      } else {
        if (state.selectionMode === 'single') {
          newSelectedRows.clear()
        }
        newSelectedRows.add(rowIndex)
      }
      return { selectedRows: newSelectedRows }
    }),

  toggleColumnSelection: (colIndex) =>
    set((state) => {
      const newSelectedColumns = new Set(state.selectedColumns)
      if (newSelectedColumns.has(colIndex)) {
        newSelectedColumns.delete(colIndex)
      } else {
        newSelectedColumns.add(colIndex)
      }
      return { selectedColumns: newSelectedColumns }
    }),

  selectAllRows: () =>
    set((state) => ({
      selectedRows: new Set(Array.from({ length: state.data.length }, (_, i) => i))
    })),

  clearSelection: () =>
    set({
      selectedRows: new Set(),
      selectedColumns: new Set(),
      selectedCells: new Set()
    }),

  selectCellRange: (startRow, startCol, endRow, endCol) => {
    const minRow = Math.min(startRow, endRow)
    const maxRow = Math.max(startRow, endRow)
    const minCol = Math.min(startCol, endCol)
    const maxCol = Math.max(startCol, endCol)

    const newSelectedCells = new Set<string>()
    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        newSelectedCells.add(`${row}-${col}`)
      }
    }
    set({ selectedCells: newSelectedCells })
  },

  copyCells: () => {
    const { selectedCells, data } = get()
    if (selectedCells.size === 0) return

    // Get bounds of selection
    const cells = Array.from(selectedCells).map(key => {
      const [row, col] = key.split('-').map(Number)
      return { row, col }
    })

    const minRow = Math.min(...cells.map(c => c.row))
    const maxRow = Math.max(...cells.map(c => c.row))
    const minCol = Math.min(...cells.map(c => c.col))
    const maxCol = Math.max(...cells.map(c => c.col))

    // Create rectangular data array
    const clipboardData: string[][] = []
    for (let row = minRow; row <= maxRow; row++) {
      const rowData: string[] = []
      for (let col = minCol; col <= maxCol; col++) {
        if (selectedCells.has(`${row}-${col}`)) {
          rowData.push(data[row]?.[col] || '')
        } else {
          rowData.push('')
        }
      }
      clipboardData.push(rowData)
    }

    set({ clipboard: { data: clipboardData, isCut: false } })

    // Also copy to system clipboard
    const text = clipboardData.map(row => row.join('\t')).join('\n')
    navigator.clipboard.writeText(text)
  },

  cutCells: () => {
    const { selectedCells, data } = get()
    if (selectedCells.size === 0) return

    // First copy the cells
    get().copyCells()

    // Mark clipboard as cut
    set((state) => ({
      clipboard: state.clipboard ? { ...state.clipboard, isCut: true } : null
    }))
  },

  pasteCells: (targetRow, targetCol) => {
    const { clipboard, data, headers } = get()
    if (!clipboard) return

    const newData = [...data]

    // Paste the clipboard data
    clipboard.data.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        const pasteRow = targetRow + rowIndex
        const pasteCol = targetCol + colIndex

        if (pasteRow < newData.length && pasteCol < headers.length) {
          if (!newData[pasteRow]) newData[pasteRow] = []
          newData[pasteRow][pasteCol] = value
        }
      })
    })

    // If it was a cut operation, clear the original cells
    if (clipboard.isCut) {
      const { selectedCells } = get()
      selectedCells.forEach(cellKey => {
        const [row, col] = cellKey.split('-').map(Number)
        if (newData[row]) {
          newData[row][col] = ''
        }
      })
      set({ clipboard: null })
    }

    set({ data: newData })
  },

  deleteCells: () => {
    const { selectedCells, data } = get()
    if (selectedCells.size === 0) return

    const newData = [...data]
    selectedCells.forEach(cellKey => {
      const [row, col] = cellKey.split('-').map(Number)
      if (newData[row]) {
        newData[row][col] = ''
      }
    })

    set({ data: newData, selectedCells: new Set() })
  },

  insertRowsAbove: (count) => {
    const { selectedCells, data, headers } = get()
    if (selectedCells.size === 0) return

    // Find the minimum row in selection
    const cells = Array.from(selectedCells).map(key => {
      const [row] = key.split('-').map(Number)
      return row
    })
    const minRow = Math.min(...cells)

    // Create new empty rows
    const newRows = Array(count).fill(null).map(() =>
      Array(headers.length).fill('')
    )

    // Insert rows
    const newData = [
      ...data.slice(0, minRow),
      ...newRows,
      ...data.slice(minRow)
    ]

    set({ data: newData })
  },

  insertRowsBelow: (count) => {
    const { selectedCells, data, headers } = get()
    if (selectedCells.size === 0) return

    // Find the maximum row in selection
    const cells = Array.from(selectedCells).map(key => {
      const [row] = key.split('-').map(Number)
      return row
    })
    const maxRow = Math.max(...cells)

    // Create new empty rows
    const newRows = Array(count).fill(null).map(() =>
      Array(headers.length).fill('')
    )

    // Insert rows
    const newData = [
      ...data.slice(0, maxRow + 1),
      ...newRows,
      ...data.slice(maxRow + 1)
    ]

    set({ data: newData })
  },

  exportSelectedCells: () => {
    const { selectedCells, data, headers } = get()
    if (selectedCells.size === 0) return ''

    // Get bounds of selection
    const cells = Array.from(selectedCells).map(key => {
      const [row, col] = key.split('-').map(Number)
      return { row, col }
    })

    const minRow = Math.min(...cells.map(c => c.row))
    const maxRow = Math.max(...cells.map(c => c.row))
    const minCol = Math.min(...cells.map(c => c.col))
    const maxCol = Math.max(...cells.map(c => c.col))

    // Create CSV content
    let csv = ''

    // Add headers for selected columns
    const selectedHeaders = []
    for (let col = minCol; col <= maxCol; col++) {
      selectedHeaders.push(headers[col] || `Column ${col + 1}`)
    }
    csv += selectedHeaders.join(',') + '\n'

    // Add data rows
    for (let row = minRow; row <= maxRow; row++) {
      const rowData = []
      for (let col = minCol; col <= maxCol; col++) {
        const value = data[row]?.[col] || ''
        // Escape values with commas or quotes
        const escapedValue = value.includes(',') || value.includes('"')
          ? `"${value.replace(/"/g, '""')}"`
          : value
        rowData.push(escapedValue)
      }
      csv += rowData.join(',') + '\n'
    }

    return csv
  },

  setSelectionMode: (mode) =>
    set({ selectionMode: mode }),

  applyFilter: (filter) =>
    set((state) => ({
      filterCriteria: [...state.filterCriteria, filter]
    })),

  removeFilter: (index) =>
    set((state) => ({
      filterCriteria: state.filterCriteria.filter((_, i) => i !== index)
    })),

  getFilteredData: () => {
    const { headers, data, filterCriteria } = get()
    
    if (filterCriteria.length === 0) {
      return { headers, rows: data }
    }

    const filteredRows = data.filter((row) => {
      return filterCriteria.every((filter) => {
        const colIndex = headers.indexOf(filter.column)
        if (colIndex === -1) return true
        
        const cellValue = row[colIndex] || ''
        
        switch (filter.operator) {
          case 'equals':
            return cellValue === filter.value
          case 'contains':
            return cellValue.toLowerCase().includes((filter.value || '').toLowerCase())
          case 'greater':
            return parseFloat(cellValue) > parseFloat(filter.value || '0')
          case 'less':
            return parseFloat(cellValue) < parseFloat(filter.value || '0')
          case 'empty':
            return cellValue.trim() === ''
          case 'not_empty':
            return cellValue.trim() !== ''
          default:
            return true
        }
      })
    })

    return { headers, rows: filteredRows }
  },

  getSelectedData: () => {
    const { headers, data, selectedRows, selectedColumns } = get()
    
    // If no selection, return empty
    if (selectedRows.size === 0 && selectedColumns.size === 0) {
      return { headers: [], rows: [] }
    }
    
    // Filter headers based on selected columns
    const selectedHeaders = selectedColumns.size > 0
      ? headers.filter((_, index) => selectedColumns.has(index))
      : headers
    
    // Filter rows based on selected rows
    const selectedData = selectedRows.size > 0
      ? data.filter((_, index) => selectedRows.has(index))
      : data
    
    // Filter columns in each row if columns are selected
    const finalData = selectedColumns.size > 0
      ? selectedData.map(row => row.filter((_, index) => selectedColumns.has(index)))
      : selectedData
    
    return { headers: selectedHeaders, rows: finalData }
  },

  setCellExplanation: (rowIndex, colIndex, explanation) =>
    set((state) => {
      const key = `${rowIndex}-${colIndex}`
      return {
        cellExplanations: {
          ...state.cellExplanations,
          [key]: explanation
        }
      }
    }),

  getCellExplanation: (rowIndex, colIndex) => {
    const key = `${rowIndex}-${colIndex}`
    return get().cellExplanations[key]
  },

  setColumnExplanations: (colIndex, explanations) =>
    set((state) => {
      const newExplanations = { ...state.cellExplanations }
      explanations.forEach((explanation, rowIndex) => {
        if (explanation) {
          const key = `${rowIndex}-${colIndex}`
          newExplanations[key] = explanation
        }
      })
      return { cellExplanations: newExplanations }
    }),

  getCellMetadata: (rowIndex, colIndex) => {
    const key = `${rowIndex}-${colIndex}`
    return get().cellMetadata.get(key)
  },

  getCellEnrichmentStatus: (rowIndex, colIndex) => {
    const key = `${rowIndex}-${colIndex}`
    const { cellEnrichmentStatus } = get()
    return cellEnrichmentStatus?.get(key)
  },
  
  getGenerationMetadata: () => {
    return get().generationMetadata
  },
  
  // Tab management methods
  addTab: (tab) =>
    set((state) => ({
      tabs: [...state.tabs, tab],
      activeTab: tab.id // Automatically switch to new tab
    })),
  
  removeTab: (tabId) =>
    set((state) => {
      const newTabs = state.tabs.filter(t => t.id !== tabId)
      const newActiveTab = state.activeTab === tabId 
        ? 'data' // Return to data tab if closing active tab
        : state.activeTab
      return {
        tabs: newTabs,
        activeTab: newActiveTab
      }
    }),
  
  setActiveTab: (tabId) =>
    set({ activeTab: tabId }),
  
  
  getTab: (tabId) => {
    return get().tabs.find(t => t.id === tabId)
  },
  
  updateTab: (tabId, updates) =>
    set((state) => ({
      tabs: state.tabs.map(tab => 
        tab.id === tabId 
          ? { ...tab, ...updates }
          : tab
      )
    })),

  // Undo/Redo Implementation
  undo: () => {
    const historyStore = useHistoryStore.getState()
    const entry = historyStore.undo()
    
    if (!entry) return
    
    const state = get()
    
    switch (entry.type) {
      case 'cell_update':
        // Restore previous cell value
        const { rowIndex, colIndex, oldValue } = entry.data
        set((state) => {
          const newData = [...state.data]
          newData[rowIndex] = [...newData[rowIndex]]
          newData[rowIndex][colIndex] = oldValue
          return { data: newData }
        })
        break
        
      case 'column_add':
        // Remove the added column
        const { columnIndex } = entry.data
        set((state) => ({
          headers: state.headers.filter((_, i) => i !== columnIndex),
          data: state.data.map(row => row.filter((_, i) => i !== columnIndex))
        }))
        break
        
      case 'column_delete':
        // Restore deleted column
        const { previousHeaders, previousData } = entry.data
        set({
          headers: previousHeaders,
          data: previousData
        })
        break
        
      case 'row_add':
        // Remove the added row
        set((state) => ({
          data: state.data.slice(0, -1)
        }))
        break
        
      case 'bulk_paste':
        // Restore previous data
        const { previousData: prevData } = entry.data
        set({ data: prevData })
        break
    }
  },
  
  redo: () => {
    const historyStore = useHistoryStore.getState()
    const entry = historyStore.redo()
    
    if (!entry) return
    
    const state = get()
    
    switch (entry.type) {
      case 'cell_update':
        // Apply the cell update again
        const { rowIndex, colIndex, newValue } = entry.data
        set((state) => {
          const newData = [...state.data]
          newData[rowIndex] = [...newData[rowIndex]]
          newData[rowIndex][colIndex] = newValue
          return { data: newData }
        })
        break
        
      case 'column_add':
        // Re-add the column
        const { header } = entry.data
        set((state) => ({
          headers: [...state.headers, header],
          data: state.data.map(row => [...row, ""])
        }))
        break
        
      case 'column_delete':
        // Re-delete the column
        const { columnIndex } = entry.data
        set((state) => ({
          headers: state.headers.filter((_, i) => i !== columnIndex),
          data: state.data.map(row => row.filter((_, i) => i !== columnIndex))
        }))
        break
        
      case 'row_add':
        // Re-add the row
        set((state) => ({
          data: [...state.data, new Array(state.headers.length).fill("")]
        }))
        break
        
      case 'bulk_paste':
        // Re-apply the paste
        const { newData } = entry.data
        set({ data: newData })
        break
    }
  },
  
  canUndo: () => useHistoryStore.getState().canUndo(),
  canRedo: () => useHistoryStore.getState().canRedo(),
  
  // Project management
  setCurrentProject: async (project) => {
    set({ currentProject: project })
    const state = get()
    
    // Calculate actual data size
    const dataString = JSON.stringify({
      headers: state.headers,
      data: state.data,
      columnEnrichmentConfigs: state.columnEnrichmentConfigs,
      cellExplanations: state.cellExplanations,
      cellMetadata: Object.fromEntries(state.cellMetadata),
      cellAttachments: Object.fromEntries(state.cellAttachments)
    })
    const estimatedSize = new Blob([dataString]).size
    
    // Prepare the full project data (used for both localStorage and IndexedDB)
    const projectWithData = {
      ...project,
      spreadsheetData: {
        headers: state.headers,
        data: state.data,
        columnEnrichmentConfigs: state.columnEnrichmentConfigs,
        cellExplanations: state.cellExplanations,
        cellMetadata: Object.fromEntries(state.cellMetadata),
        cellAttachments: Object.fromEntries(state.cellAttachments),
        tabs: state.tabs,
        activeTab: state.activeTab
      }
    }
    
    // Use IndexedDB for large datasets (>4MB), localStorage for small ones
    const maxStorageSize = 4 * 1024 * 1024 // 4MB limit for localStorage
    
    if (estimatedSize < maxStorageSize) {
      
      try {
        const projects = JSON.parse(localStorage.getItem('lighthouse_projects') || '[]')
        const existingIndex = projects.findIndex((p: any) => p.id === project.id)
        if (existingIndex >= 0) {
          projects[existingIndex] = projectWithData
        } else {
          projects.push(projectWithData)
        }
        localStorage.setItem('lighthouse_projects', JSON.stringify(projects))
      } catch (e) {
        console.warn('Could not save to localStorage, keeping in memory only:', e)
        // Continue working without persistence
      }
    } else {
      // Large dataset - use IndexedDB
      try {
        // Save full data to IndexedDB
        await indexedDBStorage.saveProject(project.id, projectWithData)
        console.log(`Saved large dataset (${(estimatedSize / 1024 / 1024).toFixed(2)}MB) to IndexedDB`)
        
        // Save metadata to localStorage for project listing
        const projectMetadata = {
          ...project,
          isLargeDataset: true,
          useIndexedDB: true,
          totalRows: state.data.length,
          totalColumns: state.headers.length,
          dataSize: estimatedSize,
          message: 'Large dataset stored in IndexedDB'
        }
        
        const projects = JSON.parse(localStorage.getItem('lighthouse_projects') || '[]')
        const existingIndex = projects.findIndex((p: any) => p.id === project.id)
        if (existingIndex >= 0) {
          projects[existingIndex] = projectMetadata
        } else {
          projects.push(projectMetadata)
        }
        localStorage.setItem('lighthouse_projects', JSON.stringify(projects))
      } catch (e) {
        console.error('Failed to save to IndexedDB:', e)
        // Fall back to memory-only
        const projectMetadata = {
          ...project,
          isLargeDataset: true,
          totalRows: state.data.length,
          totalColumns: state.headers.length,
          message: 'Dataset too large - available in current session only'
        }
        
        try {
          const projects = JSON.parse(localStorage.getItem('lighthouse_projects') || '[]')
          const existingIndex = projects.findIndex((p: any) => p.id === project.id)
          if (existingIndex >= 0) {
            projects[existingIndex] = projectMetadata
          } else {
            projects.push(projectMetadata)
          }
          localStorage.setItem('lighthouse_projects', JSON.stringify(projects))
        } catch (e2) {
          console.warn('Could not save project metadata:', e2)
        }
      }
    }
  },
  
  updateProjectMetadata: (updates) => {
    const current = get().currentProject
    if (current) {
      const updated = {
        ...current,
        ...updates,
        lastModified: new Date()
      }
      get().setCurrentProject(updated)
    }
  },
  
  saveProjectToStorage: () => {
    const { currentProject, data, headers } = get()
    if (currentProject) {
      const updated = {
        ...currentProject,
        lastModified: new Date(),
        metadata: {
          ...currentProject.metadata,
          rows: data.length,
          columns: headers.length
        }
      }
      get().setCurrentProject(updated)
    }
  },
  
  // Enrichment progress and continuation methods
  getColumnEnrichmentProgress: (columnIndex) => {
    const { columnEnrichmentConfigs, data } = get()
    const config = columnEnrichmentConfigs[columnIndex]
    
    if (!config) return null
    
    const enrichedCount = config.enrichedRows?.size || 0
    const totalRows = data.length
    const percentage = totalRows > 0 ? Math.round((enrichedCount / totalRows) * 100) : 0
    
    return {
      enriched: enrichedCount,
      total: totalRows,
      percentage
    }
  },

  continueColumnEnrichment: async (columnIndex, rowLimit) => {
    const { columnEnrichmentConfigs, data, headers, enrichColumnToNew } = get()
    const config = columnEnrichmentConfigs[columnIndex]
    
    if (!config || !config.prompt) {
      console.error('No enrichment configuration found for column', columnIndex)
      return
    }
    
    const enrichedCount = config.enrichedRows?.size || 0
    const totalRows = data.length
    
    if (enrichedCount >= totalRows) {
      console.log('All rows already enriched')
      return
    }
    
    console.log(`Continuing enrichment from row ${config.lastEnrichedRow ? config.lastEnrichedRow + 1 : 0}`)
    
    // Use enrichColumnToNew which now handles continuation
    await enrichColumnToNew(
      -1, // No source column for continuation
      headers[columnIndex], // Use existing column name
      config.prompt,
      config.formatMode,
      config.customFormat,
      config.contextColumns,
      rowLimit
    )
  },

  rerunColumnEnrichment: async (columnIndex, rowLimit, updatePrompt) => {
    const { columnEnrichmentConfigs, headers, data, enrichColumnToNew } = get()
    const config = columnEnrichmentConfigs[columnIndex]
    
    if (!config) {
      console.error('No enrichment configuration found for column', columnIndex)
      return
    }
    
    const prompt = updatePrompt || config.prompt
    if (!prompt) {
      console.error('No prompt available for re-enrichment')
      return
    }
    
    // Clear existing enrichment progress
    set((state) => ({
      columnEnrichmentConfigs: {
        ...state.columnEnrichmentConfigs,
        [columnIndex]: {
          ...state.columnEnrichmentConfigs[columnIndex],
          enrichedRows: new Set<number>(),
          lastEnrichedRow: -1,
          prompt, // Update prompt if provided
        }
      }
    }))
    
    // Clear existing cell data for this column
    set((state) => {
      const newData = state.data.map(row => {
        const newRow = [...row]
        if (newRow.length > columnIndex) {
          newRow[columnIndex] = ''
        }
        return newRow
      })
      
      // Clear cell metadata for this column
      const newCellMetadata = new Map(state.cellMetadata)
      const newCellStatus = new Map(state.cellEnrichmentStatus)
      
      for (let i = 0; i < data.length; i++) {
        const cellKey = `${i}-${columnIndex}`
        newCellMetadata.delete(cellKey)
        newCellStatus.delete(cellKey)
      }
      
      return {
        data: newData,
        cellMetadata: newCellMetadata,
        cellEnrichmentStatus: newCellStatus
      }
    })
    
    // Run enrichment from the beginning
    await enrichColumnToNew(
      -1, // No source column
      headers[columnIndex],
      prompt,
      config.formatMode,
      config.customFormat,
      config.contextColumns,
      rowLimit
    )
  },

  checkForSavedProgress: () => {
    // Check localStorage for any saved enrichment progress
    const savedProgress: Array<{ key: string; columnName: string; lastRow: number; totalRows: number; timestamp: number }> = []
    
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('enrichment_')) {
          const data = localStorage.getItem(key)
          if (data) {
            const parsed = JSON.parse(data)
            savedProgress.push({
              key,
              columnName: parsed.columnName,
              lastRow: parsed.lastEnrichedRow,
              totalRows: parsed.totalRows,
              timestamp: parsed.timestamp
            })
          }
        }
      }
    } catch (error) {
      console.error('Error checking for saved progress:', error)
    }
    
    // Sort by timestamp, newest first
    return savedProgress.sort((a, b) => b.timestamp - a.timestamp)
  },

  resumeSavedEnrichment: async (key: string) => {
    const { enrichColumnToNew, headers, addColumn } = get()
    
    try {
      const savedData = localStorage.getItem(key)
      if (!savedData) {
        throw new Error('No saved progress found for key: ' + key)
      }
      
      const progress = JSON.parse(savedData)
      console.log(`Resuming enrichment for ${progress.columnName} from row ${progress.lastEnrichedRow + 1}`)
      
      // Check if column already exists
      let columnIndex = headers.findIndex(h => h === progress.columnName)
      if (columnIndex === -1) {
        // Column doesn't exist, add it
        addColumn(progress.columnName)
        columnIndex = headers.length - 1
      }
      
      // Restore the enriched rows to the config
      set((state) => ({
        columnEnrichmentConfigs: {
          ...state.columnEnrichmentConfigs,
          [columnIndex]: {
            columnIndex,
            columnName: progress.columnName,
            prompt: progress.prompt,
            fullPrompt: progress.fullPrompt,
            formatMode: progress.formatMode || 'strict',
            customFormat: progress.customFormat,
            isConfigured: true,
            contextColumns: progress.contextColumns ? new Set(progress.contextColumns) : undefined,
            enrichedRows: new Set(progress.enrichedRows),
            totalRows: progress.totalRows,
            lastEnrichedRow: progress.lastEnrichedRow,
          }
        }
      }))
      
      // Continue enrichment from where it left off
      await enrichColumnToNew(
        -1, // No source column
        progress.columnName,
        progress.fullPrompt,
        progress.formatMode,
        progress.customFormat,
        progress.contextColumns ? new Set(progress.contextColumns) : undefined,
        undefined // No row limit, continue all remaining rows
      )
      
    } catch (error) {
      console.error('Error resuming enrichment:', error)
      throw error
    }
  },
  
  loadProject: async (projectId: string) => {
    try {
      const currentState = get()
      const projects = JSON.parse(localStorage.getItem('lighthouse_projects') || '[]')
      const project = projects.find((p: any) => p.id === projectId)
      
      if (project) {
        // Check if this is a large dataset
        if (project.isLargeDataset) {
          // Check if we already have this data in memory
          if (currentState.currentProject?.id === projectId && currentState.data.length > 0) {
            set({ currentProject: project })
            return true
          }
          
          // Try to load from IndexedDB if available
          if (project.useIndexedDB) {
            try {
              const savedData = await indexedDBStorage.loadProject(projectId)
              if (savedData && savedData.spreadsheetData) {
                const { spreadsheetData } = savedData
                
                // Validate and load data
                const headers = spreadsheetData.headers || []
                const data = spreadsheetData.data || []
                
                // Ensure data integrity
                const validatedData = data.map((row: string[]) => {
                  const normalizedRow = [...row]
                  while (normalizedRow.length < headers.length) {
                    normalizedRow.push('')
                  }
                  return normalizedRow.slice(0, headers.length)
                })
                
                console.log(`Loaded project from IndexedDB: ${project.name} with ${validatedData.length} rows × ${headers.length} columns`)
                
                // Restore all data
                set({
                  headers,
                  data: validatedData,
                  hasData: validatedData.length > 0,
                  columnEnrichmentConfigs: spreadsheetData.columnEnrichmentConfigs || {},
                  cellExplanations: spreadsheetData.cellExplanations || {},
                  cellMetadata: new Map(Object.entries(spreadsheetData.cellMetadata || {})),
                  cellAttachments: new Map(Object.entries(spreadsheetData.cellAttachments || {})),
                  tabs: spreadsheetData.tabs || [],
                  activeTab: spreadsheetData.activeTab || 'data',
                  currentProject: project
                })
                
                return true
              }
            } catch (e) {
              console.error('Failed to load from IndexedDB:', e)
            }
          }
          
          // IndexedDB not available or failed
          return false
        } else if (project.spreadsheetData) {
          // Regular project with data saved in localStorage
          const { spreadsheetData } = project
          
          // Validate data before loading
          const headers = spreadsheetData.headers || []
          const data = spreadsheetData.data || []
          
          // Ensure data integrity - all rows have same column count as headers
          const validatedData = data.map((row: string[]) => {
            const normalizedRow = [...row]
            while (normalizedRow.length < headers.length) {
              normalizedRow.push('')
            }
            return normalizedRow.slice(0, headers.length)
          })
          
          console.log(`Loading project: ${project.name} with ${validatedData.length} rows × ${headers.length} columns`)
          
          // Restore all spreadsheet data
          set({
            headers,
            data: validatedData,
            hasData: validatedData.length > 0,
            columnEnrichmentConfigs: spreadsheetData.columnEnrichmentConfigs || {},
            cellExplanations: spreadsheetData.cellExplanations || {},
            cellMetadata: new Map(Object.entries(spreadsheetData.cellMetadata || {})),
            cellAttachments: new Map(Object.entries(spreadsheetData.cellAttachments || {})),
            tabs: spreadsheetData.tabs || [],
            activeTab: spreadsheetData.activeTab || 'data',
            currentProject: project
          })
          
          return true
        } else {
          // Project exists but has no data
          set({
            currentProject: project,
            headers: [],
            data: [],
            hasData: false
          })
          return false
        }
      }
    } catch (error) {
      console.error('Failed to load project:', error)
    }
    return false
  },

  // Auto-save functionality
  triggerAutosave: () => {
    const state = get()
    console.log('[Auto-save] triggerAutosave called', {
      enabled: state.autosaveEnabled,
      hasData: state.data.length > 0,
      key: state.autosaveKey
    })
    
    if (!state.autosaveEnabled || !state.data.length) {
      console.log('[Auto-save] Skipping - not enabled or no data')
      return
    }
    
    // Generate or use existing autosave key
    let autosaveKey = state.autosaveKey
    if (!autosaveKey) {
      autosaveKey = Date.now().toString()
      set({ autosaveKey })
      console.log('[Auto-save] Generated new key:', autosaveKey)
    }
    
    const autosaveData = {
      headers: state.headers,
      data: state.data,
      columnEnrichmentConfigs: state.columnEnrichmentConfigs,
      columnFormats: state.columnFormats,
      timestamp: new Date().toISOString(),
      projectId: state.currentProject?.id,
      projectName: state.currentProject?.name || 'Untitled'
    }
    
    try {
      // First, clear ALL old autosaves to make room
      const keysToRemove = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('autosave_') && key !== `autosave_${autosaveKey}`) {
          keysToRemove.push(key)
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key))
      if (keysToRemove.length > 0) {
        console.log(`[Auto-save] Cleared ${keysToRemove.length} old autosaves to make room`)
      }
      
      // Check storage size before saving
      const dataStr = JSON.stringify(autosaveData)
      const sizeInBytes = new Blob([dataStr]).size
      const sizeInMB = (sizeInBytes / 1024 / 1024).toFixed(2)
      console.log(`[Auto-save] Data size: ${sizeInMB} MB`)
      
      // If data is too large (>2MB), save only essential data
      let dataToSave = dataStr
      if (sizeInBytes > 2 * 1024 * 1024) {
        console.warn('[Auto-save] Data too large, saving only essential data')
        // Limit data to first 1000 rows
        const limitedData = state.data.slice(0, 1000)
        const minimalData = {
          headers: state.headers,
          data: limitedData,
          timestamp: new Date().toISOString(),
          projectName: state.currentProject?.name || 'Untitled',
          totalRows: state.data.length,
          truncated: limitedData.length < state.data.length
        }
        dataToSave = JSON.stringify(minimalData)
        console.log(`[Auto-save] Truncated to ${limitedData.length} rows (from ${state.data.length})`)
      }
      
      // Save to localStorage with autosave prefix
      localStorage.setItem(`autosave_${autosaveKey}`, dataToSave)
      set({ lastAutosave: new Date() })
      console.log('[Auto-save] Data saved successfully')
    } catch (error) {
      console.error('[Auto-save] Failed to save:', error)
      // If localStorage is full, try more aggressive cleanup
      try {
        console.log('[Auto-save] Storage full, attempting aggressive cleanup')
        
        // Clear ALL autosaves except current
        const allKeys = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key && key.startsWith('autosave_')) {
            allKeys.push(key)
          }
        }
        allKeys.forEach(key => localStorage.removeItem(key))
        console.log(`[Auto-save] Cleared ALL ${allKeys.length} autosaves`)
        
        // Try again with very minimal data (only first 100 rows)
        const veryMinimalData = {
          headers: state.headers,
          data: state.data.slice(0, 100),
          timestamp: new Date().toISOString(),
          projectName: state.currentProject?.name || 'Untitled',
          totalRows: state.data.length,
          truncated: true
        }
        const minimalStr = JSON.stringify(veryMinimalData)
        localStorage.setItem(`autosave_${autosaveKey}`, minimalStr)
        set({ lastAutosave: new Date() })
        console.log('[Auto-save] Saved minimal data (100 rows) after aggressive cleanup')
      } catch (cleanupError) {
        console.error('[Auto-save] Failed even after aggressive cleanup:', cleanupError)
        // Last resort: disable auto-save
        set({ autosaveEnabled: false })
        console.error('[Auto-save] Auto-save disabled due to persistent storage issues')
      }
    }
  },

  loadAutosave: async () => {
    try {
      // Find most recent autosave
      let mostRecent = null
      let mostRecentKey = null
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('autosave_')) {
          const data = localStorage.getItem(key)
          if (data) {
            try {
              const parsed = JSON.parse(data)
              if (!mostRecent || new Date(parsed.timestamp) > new Date(mostRecent.timestamp)) {
                mostRecent = parsed
                mostRecentKey = key
              }
            } catch (e) {
              // Invalid autosave, skip
            }
          }
        }
      }
      
      if (mostRecent && mostRecentKey) {
        // Load the autosaved data
        set({
          headers: mostRecent.headers || [],
          data: mostRecent.data || [],
          columnEnrichmentConfigs: mostRecent.columnEnrichmentConfigs || {},
          columnFormats: mostRecent.columnFormats || {},
          hasData: true,
          autosaveKey: mostRecentKey.replace('autosave_', ''),
          lastAutosave: new Date(mostRecent.timestamp)
        })
        
        console.log(`[Auto-save] Restored data from ${mostRecent.timestamp}`)
        return true
      }
    } catch (error) {
      console.error('[Auto-save] Failed to load:', error)
    }
    return false
  },

  clearAutosave: () => {
    const state = get()
    if (state.autosaveKey) {
      try {
        localStorage.removeItem(`autosave_${state.autosaveKey}`)
        console.log('[Auto-save] Cleared autosave data')
      } catch (error) {
        console.error('[Auto-save] Failed to clear:', error)
      }
    }
    set({ autosaveKey: null, lastAutosave: null })
  },

  setAutosaveEnabled: (enabled) => {
    set({ autosaveEnabled: enabled })
    if (enabled) {
      // Trigger immediate save when enabled
      get().triggerAutosave()
    }
  },
}})

async function enrichCell(value: string, prompt: string): Promise<string> {
  try {
    // Enriching cell with value and prompt

    const response = await fetch("/api/enrich", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        value,
        prompt,
      }),
    })

    // API response status

    if (!response.ok) {
      const errorText = await response.text()
      // API error response
      throw new Error(`API returned ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    // API response data

    if (data.enrichedValue === undefined || data.enrichedValue === null) {
      throw new Error("No enriched value returned from API")
    }
    
    // Log if empty value
    if (data.enrichedValue === '') {
      console.log('[Enrichment] Empty value returned from API - data may not be available')
    }

    return data.enrichedValue
  } catch (error) {
    // Error enriching cell
    throw new Error(`Failed to enrich cell: ${error.message}`)
  }
}

// Helper function for retry logic with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      // Don't retry on non-retriable errors (client errors)
      if (error.message?.includes('API returned 4')) {
        throw error
      }
      
      if (attempt < maxRetries) {
        const delay = initialDelay * Math.pow(2, attempt) // Exponential backoff
        console.log(`[Retry] Attempt ${attempt + 1} failed, retrying in ${delay}ms...`)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }
  
  throw lastError
}

async function enrichCellWithContext(
  rowContext: Record<string, string>,
  primaryValue: string,
  prompt: string,
  headers: string[],
  customFormat?: CustomFormat,
  attachmentContext?: string
): Promise<{ value: string; process?: { 
  query: string; 
  response: string; 
  citations?: Array<{ uri: string; title: string; snippet?: string }>; 
  timestamp: string;
  provider?: string;
  model?: string;
  confidence?: number;
  status?: string;
  verification?: Record<string, unknown>;
  entity?: string;
  routerType?: string;
  estimatedCost?: number;
} }> {
  try {
    // Replace column placeholders in prompt with actual values
    let processedPrompt = prompt
    headers.forEach((header) => {
      if (header && rowContext[header]) {
        const placeholder = new RegExp(`\\{${header}\\}`, 'gi')
        processedPrompt = processedPrompt.replace(placeholder, rowContext[header])
      }
    })

    // Enriching with row context and prompt
    if (attachmentContext) {
      // Using attachment context
    }

    // Use retry logic for the API call
    const result = await retryWithBackoff(async () => {
      console.log('[Client] Sending enrichment request:', {
        value: primaryValue,
        prompt: processedPrompt.substring(0, 100),
        hasRowContext: !!rowContext,
        contextKeys: rowContext ? Object.keys(rowContext) : [],
        hasCustomFormat: !!customFormat,
        hasAttachmentContext: !!attachmentContext
      })

      const response = await fetch("/api/enrich", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          value: primaryValue,
          prompt: processedPrompt,
          rowContext,
          customFormat,
          attachmentContext,
        }),
      })

      console.log('[Client] API response status:', response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('[Client] API error response:', errorText)
        throw new Error(`API returned ${response.status}: ${errorText}`)
      }

      const data = await response.json()
      console.log('[Client] API response data:', {
        hasEnrichedValue: data.enrichedValue !== undefined && data.enrichedValue !== null,
        enrichedValue: data.enrichedValue?.substring(0, 50),
        hasProcess: !!data.process,
        source: data.source,
        model: data.model
      })

      if (data.enrichedValue === undefined || data.enrichedValue === null) {
        throw new Error("No enriched value returned from API")
      }

      // Log if empty value
      if (data.enrichedValue === '') {
        console.log('[Client] Empty value returned from API - data may not be available')
      }

      return {
        value: data.enrichedValue,
        process: data.process
      }
    }, 3, 1000) // 3 retries with 1 second initial delay

    return result
  } catch (error) {
    // Error enriching cell with context
    throw new Error(`Failed to enrich cell: ${error.message}`)
  }
}
