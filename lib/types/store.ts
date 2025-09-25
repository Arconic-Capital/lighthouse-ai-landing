/**
 * Store-specific type definitions for Zustand
 */

import type {
  CellMetadata,
  CellAttachment,
  ColumnAttachment,
  ColumnEnrichmentConfig,
  EnrichmentStatus,
  FilterCriteria,
  FormatMode,
  CustomFormat,
  Tab,
  ProjectMetadata,
  TemplateDefinition,
  SelectionMode,
} from './index'

// ============================================
// Spreadsheet Store Types
// ============================================

export interface SpreadsheetStore {
  // Data
  headers: string[]
  data: string[][]
  hasData: boolean
  currentTemplate?: TemplateDefinition
  generationMetadata?: GenerationMetadata
  
  // Project
  currentProject?: ProjectMetadata
  
  // Tabs
  tabs: Tab[]
  activeTab: string
  
  // Enrichment
  enrichmentStatus: Record<number, EnrichmentStatus>
  columnFormats: Record<string, ColumnFormatPreference>
  columnEnrichmentConfigs: Record<number, ColumnEnrichmentConfig>
  
  // Selection
  selectedCells: Set<string>
  selectedRows: Set<number>
  selectedColumns: Set<number>
  selectionMode: SelectionMode
  
  // Metadata
  cellExplanations: Record<string, string>
  cellMetadata: Map<string, CellMetadata>
  cellAttachments: Map<string, CellAttachment[]>
  
  // Filtering
  filterCriteria: FilterCriteria[]
  
  // Auto-save
  autosaveEnabled: boolean
  autosaveKey: string | null
  lastAutosave: Date | null
  
  // Actions - Data Management
  setData: (headers: string[], rows: string[][]) => void
  setDataFromTemplate: (
    template: TemplateDefinition,
    generationMetadata?: GenerationMetadata,
    cellMetadata?: CellMetadata[]
  ) => void
  updateCell: (rowIndex: number, colIndex: number, value: string) => void
  clearData: () => void
  
  // Actions - Column Management
  addColumn: (header: string) => number
  addColumnWithEnrichment: (
    header: string,
    config?: Partial<ColumnEnrichmentConfig>
  ) => void
  insertColumnBefore: (index: number, header: string) => void
  removeColumn: (index: number) => void
  renameColumn: (index: number, newName: string) => void
  
  // Actions - Row Management
  addRow: () => void
  removeRow: (index: number) => void
  duplicateRow: (index: number) => void
  
  // Actions - Enrichment
  enrichColumn: (
    columnIndex: number,
    prompt: string,
    contextColumns?: Set<number>
  ) => Promise<void>
  enrichColumnToNew: (
    sourceColumnIndex: number,
    newColumnName: string,
    prompt: string,
    formatMode?: FormatMode,
    customFormat?: CustomFormat,
    contextColumns?: Set<number>
  ) => Promise<void>
  enrichSingleCell: (
    rowIndex: number,
    columnIndex: number,
    prompt?: string,
    contextColumns?: Set<number>
  ) => Promise<void>
  enrichSelectedCells: (
    columnIndex: number,
    selectedRows: Set<number>,
    prompt?: string,
    contextColumns?: Set<number>
  ) => Promise<void>
  enrichExistingColumn: (
    columnIndex: number,
    scope: 'cell' | 'selected' | 'all',
    selectedRows?: Set<number>,
    rowIndex?: number
  ) => Promise<void>
  
  // Actions - Configuration
  storeColumnEnrichmentConfig: (
    columnIndex: number,
    config: Partial<ColumnEnrichmentConfig>
  ) => void
  getColumnEnrichmentConfig: (
    columnIndex: number
  ) => ColumnEnrichmentConfig | undefined
  setColumnFormat: (
    columnName: string,
    formatMode: FormatMode,
    dataType?: string,
    customFormat?: CustomFormat
  ) => void
  getColumnFormat: (columnName: string) => ColumnFormatPreference | undefined
  
  // Actions - Attachments
  addColumnAttachment: (columnIndex: number, attachment: ColumnAttachment) => void
  removeColumnAttachment: (columnIndex: number, attachmentId: string) => void
  getColumnAttachments: (columnIndex: number) => ColumnAttachment[] | undefined
  setCellAttachments: (
    rowIndex: number,
    colIndex: number,
    attachments: CellAttachment[]
  ) => void
  getCellAttachments: (
    rowIndex: number,
    colIndex: number
  ) => CellAttachment[] | undefined
  addCellAttachment: (
    rowIndex: number,
    colIndex: number,
    attachment: CellAttachment
  ) => void
  removeCellAttachment: (
    rowIndex: number,
    colIndex: number,
    attachmentId: string
  ) => void
  
  // Actions - Selection
  toggleCellSelection: (rowIndex: number, colIndex: number) => void
  clearCellSelection: () => void
  getSelectedCells: () => Array<{ row: number; col: number }>
  toggleRowSelection: (rowIndex: number) => void
  toggleColumnSelection: (colIndex: number) => void
  selectAllRows: () => void
  clearSelection: () => void
  setSelectionMode: (mode: SelectionMode) => void
  
  // Actions - Filtering
  applyFilter: (filter: FilterCriteria) => void
  removeFilter: (index: number) => void
  clearFilters: () => void
  getFilteredData: () => { headers: string[]; rows: string[][] }
  getSelectedData: () => { headers: string[]; rows: string[][] }
  
  // Actions - Metadata
  setCellExplanation: (
    rowIndex: number,
    colIndex: number,
    explanation: string
  ) => void
  getCellExplanation: (
    rowIndex: number,
    colIndex: number
  ) => string | undefined
  setColumnExplanations: (colIndex: number, explanations: string[]) => void
  getCellMetadata: (
    rowIndex: number,
    colIndex: number
  ) => CellMetadata | undefined
  getGenerationMetadata: () => GenerationMetadata | undefined
  
  // Actions - Tab Management
  addTab: (tab: Tab) => void
  removeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
  getTab: (tabId: string) => Tab | undefined
  updateTab: (tabId: string, updates: Partial<Tab>) => void
  
  // Actions - Undo/Redo
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  
  // Actions - Project Management
  setCurrentProject: (project: ProjectMetadata) => void
  updateProjectMetadata: (updates: Partial<ProjectMetadata>) => void
  saveProjectToStorage: () => void
  
  // Actions - Auto-save
  triggerAutosave: () => void
  loadAutosave: () => Promise<boolean>
  clearAutosave: () => void
  setAutosaveEnabled: (enabled: boolean) => void
}

// ============================================
// Supporting Types
// ============================================

export interface GenerationMetadata {
  prompt: string
  query: string
  response: string
  citations: string[]
  timestamp: string
  itemsFound: number
  requestedCount: number
  source: string
}

export interface ColumnFormatPreference {
  formatMode: FormatMode
  dataType?: string
  customFormat?: CustomFormat
}

// ============================================
// History Store Types
// ============================================

export interface HistoryStore {
  history: HistoryEntry[]
  currentIndex: number
  maxHistorySize: number
  
  // Actions
  pushHistory: (entry: HistoryEntry) => void
  undo: () => HistoryEntry | undefined
  redo: () => HistoryEntry | undefined
  clearHistory: () => void
  canUndo: () => boolean
  canRedo: () => boolean
}

export interface HistoryEntry {
  type: HistoryActionType
  timestamp: number
  data: any
  description: string
}

export type HistoryActionType =
  | 'cell_update'
  | 'column_add'
  | 'column_remove'
  | 'column_rename'
  | 'row_add'
  | 'row_remove'
  | 'data_import'
  | 'data_clear'
  | 'enrichment'
  | 'filter_apply'
  | 'filter_remove'

// ============================================
// UI Store Types
// ============================================

export interface UIStore {
  // Modals
  modals: {
    findData: boolean
    enrichment: boolean
    export: boolean
    settings: boolean
  }
  
  // Sidebars
  sidebars: {
    generate: boolean
    export: boolean
  }
  
  // Loading States
  loading: {
    global: boolean
    enrichment: boolean
    generation: boolean
    export: boolean
  }
  
  // Notifications
  notifications: Notification[]
  
  // Actions
  openModal: (modal: keyof UIStore['modals']) => void
  closeModal: (modal: keyof UIStore['modals']) => void
  toggleSidebar: (sidebar: keyof UIStore['sidebars']) => void
  setLoading: (key: keyof UIStore['loading'], value: boolean) => void
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
}

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
}

// ============================================
// Settings Store Types
// ============================================

export interface SettingsStore {
  // AI Settings
  aiProvider: 'openai' | 'anthropic' | 'perplexity' | 'gemini'
  aiModel: string
  temperature: number
  maxTokens: number
  
  // Display Settings
  theme: 'light' | 'dark' | 'system'
  compactMode: boolean
  showLineNumbers: boolean
  cellPadding: 'compact' | 'normal' | 'comfortable'
  
  // Data Settings
  autoSave: boolean
  autoSaveInterval: number
  maxUndoHistory: number
  
  // Export Settings
  defaultExportFormat: 'csv' | 'xlsx' | 'json'
  includeHeaders: boolean
  includeMetadata: boolean
  
  // Actions
  updateAISettings: (settings: Partial<AISettings>) => void
  updateDisplaySettings: (settings: Partial<DisplaySettings>) => void
  updateDataSettings: (settings: Partial<DataSettings>) => void
  updateExportSettings: (settings: Partial<ExportSettings>) => void
  resetToDefaults: () => void
  loadFromStorage: () => void
  saveToStorage: () => void
}

export interface AISettings {
  provider: string
  model: string
  temperature: number
  maxTokens: number
}

export interface DisplaySettings {
  theme: string
  compactMode: boolean
  showLineNumbers: boolean
  cellPadding: string
}

export interface DataSettings {
  autoSave: boolean
  autoSaveInterval: number
  maxUndoHistory: number
}

export interface ExportSettings {
  defaultFormat: string
  includeHeaders: boolean
  includeMetadata: boolean
}