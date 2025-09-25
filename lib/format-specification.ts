/**
 * Format Specification System
 * Defines exact data formats for enrichment operations
 */

export interface TransformStep {
  type: 'remove' | 'add' | 'replace' | 'case' | 'format'
  target?: string
  value?: string
  pattern?: RegExp
}

export interface FormatRules {
  required: string[]   // Elements that must be present
  optional: string[]   // Elements that may be present
  forbidden: string[]  // Elements that must NOT be present
}

export interface FormatSpecification {
  // Core identification
  dataType: string          // email, url, currency, date, number, text, etc.
  subType?: string          // For currency: USD, EUR; For date: ISO, US, EU
  
  // Format definition
  pattern: string           // Regex pattern as string (will be converted to RegExp)
  examples: string[]        // 2-3 examples of correct format
  antiExamples?: string[]   // Examples of incorrect format to avoid
  
  // Validation rules
  rules: FormatRules
  
  // Transformation pipeline
  transformations: TransformStep[]
  
  // Metadata
  confidence: number        // 0-1 confidence in format determination
  reasoning: string         // Explanation of why this format was chosen
  contextClues: string[]    // What context helped determine the format
  
  // Special handling
  allowNull?: boolean       // Whether null/empty values are acceptable
  defaultValue?: string     // Default if no value found
  fallbackFormat?: string   // Alternative format if primary fails
}

/**
 * Common format specifications for reuse
 */
export const CommonFormats: Record<string, Partial<FormatSpecification>> = {
  // Currency formats
  currencyMillions: {
    dataType: 'currency',
    subType: 'millions',
    pattern: '^\\$\\d{1,3}(\\.\\d{1,2})?M$',
    examples: ['$45M', '$123.5M', '$1M'],
    rules: {
      required: ['$', 'M'],
      optional: ['.', 'decimal'],
      forbidden: ['text', 'billion', 'thousand']
    },
    transformations: [
      { type: 'remove', target: 'spaces' },
      { type: 'remove', target: 'commas' },
      { type: 'replace', pattern: /million/i, value: 'M' },
      { type: 'add', target: 'prefix', value: '$' },
      { type: 'add', target: 'suffix', value: 'M' }
    ]
  },
  
  currencyBillions: {
    dataType: 'currency',
    subType: 'billions',
    pattern: '^\\$\\d{1,4}(\\.\\d{1,2})?B$',
    examples: ['$45B', '$1.2B', '$100B', '$1000B'],
    rules: {
      required: ['$', 'B'],
      optional: ['.', 'decimal'],
      forbidden: ['text', 'million', 'thousand']
    },
    transformations: [
      { type: 'remove', target: 'spaces' },
      { type: 'remove', target: 'commas' },
      { type: 'replace', pattern: /billion/i, value: 'B' },
      { type: 'add', target: 'prefix', value: '$' },
      { type: 'add', target: 'suffix', value: 'B' }
    ]
  },
  
  currencyExact: {
    dataType: 'currency',
    subType: 'exact',
    pattern: '^\\$[\\d,]+(\\.\\d{2})?$',
    examples: ['$1,234,567', '$50,000.00', '$999'],
    rules: {
      required: ['$', 'digits'],
      optional: ['commas', 'cents'],
      forbidden: ['M', 'B', 'K', 'text']
    },
    transformations: [
      { type: 'format', target: 'number', value: 'currency' },
      { type: 'add', target: 'prefix', value: '$' }
    ]
  },
  
  // Email format
  email: {
    dataType: 'email',
    pattern: '^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$',
    examples: ['john.smith@company.com', 'contact@example.org'],
    rules: {
      required: ['@', '.', 'domain'],
      optional: ['.', '-', '_'],
      forbidden: ['spaces', 'uppercase']
    },
    transformations: [
      { type: 'case', value: 'lower' },
      { type: 'remove', target: 'spaces' },
      { type: 'remove', target: 'mailto:' }
    ]
  },
  
  // URL format
  url: {
    dataType: 'url',
    pattern: '^https?://[\\w.-]+\\.[a-z]{2,}(/.*)?$',
    examples: ['https://www.example.com', 'https://app.company.io'],
    rules: {
      required: ['https://', 'domain'],
      optional: ['www', 'path'],
      forbidden: ['spaces', 'quotes']
    },
    transformations: [
      { type: 'case', value: 'lower' },
      { type: 'add', target: 'prefix', value: 'https://' },
      { type: 'remove', target: 'trailing-slash' }
    ]
  },
  
  // Date formats
  dateISO: {
    dataType: 'date',
    subType: 'ISO',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
    examples: ['2024-03-15', '2023-12-31'],
    rules: {
      required: ['year', 'month', 'day', 'hyphens'],
      optional: [],
      forbidden: ['slashes', 'text']
    },
    transformations: [
      { type: 'format', target: 'date', value: 'YYYY-MM-DD' }
    ]
  },
  
  // Number formats
  numberThousands: {
    dataType: 'number',
    subType: 'thousands',
    pattern: '^\\d{1,3}(,\\d{3})*$',
    examples: ['5,000', '123,456', '1,000,000'],
    rules: {
      required: ['digits', 'commas'],
      optional: [],
      forbidden: ['$', 'text', 'decimals']
    },
    transformations: [
      { type: 'format', target: 'number', value: 'thousands' }
    ]
  },
  
  percentage: {
    dataType: 'percentage',
    pattern: '^\\d{1,3}(\\.\\d{1,2})?%$',
    examples: ['45%', '12.5%', '100%'],
    rules: {
      required: ['digits', '%'],
      optional: ['decimal'],
      forbidden: ['text']
    },
    transformations: [
      { type: 'add', target: 'suffix', value: '%' }
    ]
  }
}

/**
 * Validates a value against a format specification
 */
export function validateAgainstSpec(value: string, spec: FormatSpecification): boolean {
  if (!value && spec.allowNull) return true
  if (!value) return false
  
  // Check against pattern
  const pattern = new RegExp(spec.pattern)
  if (!pattern.test(value)) return false
  
  // Check required elements
  for (const req of spec.rules.required) {
    if (req === 'digits' && !/\d/.test(value)) return false
    if (req === '@' && !value.includes('@')) return false
    if (req === '$' && !value.includes('$')) return false
    if (req === '.' && !value.includes('.')) return false
    if (req === 'domain' && !/\.[a-z]{2,}/i.test(value)) return false
  }
  
  // Check forbidden elements
  for (const forbidden of spec.rules.forbidden) {
    if (forbidden === 'spaces' && /\s/.test(value)) return false
    if (forbidden === 'text' && /[a-zA-Z]{2,}/.test(value.replace(/[BMK]$/i, ''))) return false
    if (forbidden === 'uppercase' && /[A-Z]/.test(value)) return false
  }
  
  return true
}

/**
 * Applies transformations to a value according to the specification
 */
export function applyTransformations(value: string, spec: FormatSpecification): string {
  let result = value
  
  for (const transform of spec.transformations) {
    switch (transform.type) {
      case 'remove':
        if (transform.target === 'spaces') result = result.replace(/\s+/g, '')
        if (transform.target === 'commas') result = result.replace(/,/g, '')
        if (transform.target === 'mailto:') result = result.replace(/^mailto:/i, '')
        if (transform.target === 'trailing-slash') result = result.replace(/\/$/, '')
        break
        
      case 'add':
        if (transform.target === 'prefix' && transform.value) {
          if (!result.startsWith(transform.value)) {
            result = transform.value + result
          }
        }
        if (transform.target === 'suffix' && transform.value) {
          if (!result.endsWith(transform.value)) {
            result = result + transform.value
          }
        }
        break
        
      case 'replace':
        if (transform.pattern && transform.value) {
          result = result.replace(transform.pattern, transform.value)
        }
        break
        
      case 'case':
        if (transform.value === 'lower') result = result.toLowerCase()
        if (transform.value === 'upper') result = result.toUpperCase()
        if (transform.value === 'title') {
          result = result.replace(/\b\w/g, c => c.toUpperCase())
        }
        break
        
      case 'format':
        if (transform.target === 'number' && transform.value === 'thousands') {
          const num = parseFloat(result.replace(/[^\d.]/g, ''))
          if (!isNaN(num)) {
            result = num.toLocaleString('en-US')
          }
        }
        if (transform.target === 'number' && transform.value === 'currency') {
          const num = parseFloat(result.replace(/[^\d.]/g, ''))
          if (!isNaN(num)) {
            result = num.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
              minimumFractionDigits: 0,
              maximumFractionDigits: 2
            })
          }
        }
        if (transform.target === 'date' && transform.value === 'YYYY-MM-DD') {
          const date = new Date(result)
          if (!isNaN(date.getTime())) {
            result = date.toISOString().split('T')[0]
          }
        }
        break
    }
  }
  
  return result
}

/**
 * Determines the best format specification based on prompt and context
 */
export function inferFormatFromPrompt(prompt: string, context?: any): Partial<FormatSpecification> {
  const promptLower = prompt.toLowerCase()
  
  // Check for currency indicators
  if (promptLower.includes('tam') || promptLower.includes('total addressable market')) {
    // TAM is typically in billions
    return CommonFormats.currencyBillions
  }
  
  if (promptLower.includes('revenue') || promptLower.includes('arr') || promptLower.includes('mrr')) {
    // Check context for company size hints
    if (context?.rowData?.['Company Size'] === 'Enterprise' || 
        promptLower.includes('billion')) {
      return CommonFormats.currencyBillions
    }
    return CommonFormats.currencyMillions
  }
  
  if (promptLower.includes('funding') || promptLower.includes('valuation')) {
    return CommonFormats.currencyMillions
  }
  
  if (promptLower.includes('salary') || promptLower.includes('price')) {
    return CommonFormats.currencyExact
  }
  
  // Check for other data types
  if (promptLower.includes('email')) return CommonFormats.email
  if (promptLower.includes('website') || promptLower.includes('url')) return CommonFormats.url
  if (promptLower.includes('date') || promptLower.includes('founded')) return CommonFormats.dateISO
  if (promptLower.includes('employees') || promptLower.includes('headcount')) return CommonFormats.numberThousands
  if (promptLower.includes('percentage') || promptLower.includes('growth rate')) return CommonFormats.percentage
  
  // Default to text
  return {
    dataType: 'text',
    pattern: '.*',
    examples: [],
    rules: {
      required: [],
      optional: [],
      forbidden: []
    },
    transformations: []
  }
}