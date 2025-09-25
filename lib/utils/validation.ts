/**
 * Validation utility functions
 */

import { REGEX_PATTERNS } from '../constants'

/**
 * Validate email address
 */
export function isValidEmail(email: string): boolean {
  return REGEX_PATTERNS.EMAIL.test(email)
}

/**
 * Validate URL
 */
export function isValidUrl(url: string): boolean {
  return REGEX_PATTERNS.URL.test(url)
}

/**
 * Validate phone number
 */
export function isValidPhone(phone: string): boolean {
  return REGEX_PATTERNS.PHONE.test(phone)
}

/**
 * Validate ISO date
 */
export function isValidDate(date: string): boolean {
  return REGEX_PATTERNS.DATE_ISO.test(date) && !isNaN(Date.parse(date))
}

/**
 * Validate number
 */
export function isValidNumber(value: string): boolean {
  return REGEX_PATTERNS.NUMBER.test(value)
}

/**
 * Validate currency
 */
export function isValidCurrency(value: string): boolean {
  return REGEX_PATTERNS.CURRENCY.test(value)
}

/**
 * Check if string is empty or whitespace
 */
export function isEmpty(value: string | null | undefined): boolean {
  return !value || value.trim().length === 0
}

/**
 * Validate file type
 */
export function isValidFileType(fileName: string, allowedTypes: string[]): boolean {
  const extension = fileName.split('.').pop()?.toLowerCase()
  return extension ? allowedTypes.includes(extension) : false
}

/**
 * Validate file size
 */
export function isValidFileSize(sizeInBytes: number, maxSizeInMB: number): boolean {
  return sizeInBytes <= maxSizeInMB * 1024 * 1024
}

/**
 * Validate CSV headers
 */
export function validateCSVHeaders(headers: string[]): string[] {
  const errors: string[] = []
  
  if (headers.length === 0) {
    errors.push('No headers found')
  }
  
  const duplicates = headers.filter((h, i) => headers.indexOf(h) !== i)
  if (duplicates.length > 0) {
    errors.push(`Duplicate headers: ${duplicates.join(', ')}`)
  }
  
  const emptyHeaders = headers.filter(h => isEmpty(h))
  if (emptyHeaders.length > 0) {
    errors.push('Empty headers found')
  }
  
  return errors
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove HTML brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .trim()
}