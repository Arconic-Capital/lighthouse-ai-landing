/**
 * CSV utility functions
 */

/**
 * Parse CSV string to array
 */
export function parseCSV(csvString: string): { headers: string[]; data: string[][] } {
  const lines = csvString.trim().split('\n')
  if (lines.length === 0) {
    return { headers: [], data: [] }
  }

  const headers = parseCSVLine(lines[0])
  const data = lines.slice(1).map(line => parseCSVLine(line))

  return { headers, data }
}

/**
 * Parse a single CSV line handling quoted values
 */
export function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const nextChar = line[i + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }

  result.push(current)
  return result.map(val => val.trim())
}

/**
 * Convert array to CSV string
 */
export function arrayToCSV(headers: string[], data: string[][]): string {
  const csvHeaders = headers.map(h => escapeCSVValue(h)).join(',')
  const csvRows = data.map(row => 
    row.map(cell => escapeCSVValue(cell)).join(',')
  )
  
  return [csvHeaders, ...csvRows].join('\n')
}

/**
 * Escape CSV value if needed
 */
export function escapeCSVValue(value: string): string {
  if (value == null) return ''
  
  value = String(value)
  
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  
  return value
}

/**
 * Download CSV file
 */
export function downloadCSV(filename: string, headers: string[], data: string[][]): void {
  const csv = arrayToCSV(headers, data)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(url)
}

/**
 * Validate CSV data
 */
export function validateCSVData(headers: string[], data: string[][]): string[] {
  const errors: string[] = []
  
  if (headers.length === 0) {
    errors.push('No headers found')
  }
  
  if (data.length === 0) {
    errors.push('No data rows found')
  }
  
  const columnCount = headers.length
  data.forEach((row, index) => {
    if (row.length !== columnCount) {
      errors.push(`Row ${index + 1} has ${row.length} columns, expected ${columnCount}`)
    }
  })
  
  return errors
}

/**
 * Get CSV stats
 */
export function getCSVStats(headers: string[], data: string[][]) {
  return {
    rowCount: data.length,
    columnCount: headers.length,
    cellCount: data.length * headers.length,
    emptyCells: data.flat().filter(cell => !cell || cell.trim() === '').length,
    uniqueValues: headers.map((header, index) => ({
      header,
      count: new Set(data.map(row => row[index])).size
    }))
  }
}