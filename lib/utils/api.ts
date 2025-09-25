/**
 * API utility functions
 */

import { APIError } from '../types'

/**
 * Make API request with error handling
 */
export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers
      },
      ...options
    })

    if (!response.ok) {
      throw new APIError(
        `API request failed: ${response.statusText}`,
        'API_ERROR',
        response.status
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }
    
    throw new APIError(
      'Network request failed',
      'NETWORK_ERROR',
      500,
      error
    )
  }
}

/**
 * Create API endpoint URL
 */
export function createApiUrl(path: string, params?: Record<string, string>): string {
  // Handle server-side rendering
  const origin = typeof window !== 'undefined'
    ? window.location.origin
    : process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

  const url = new URL(path, origin)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })
  }

  return url.toString()
}

/**
 * Handle API errors
 */
export function handleApiError(error: unknown): string {
  if (error instanceof APIError) {
    return error.message
  }
  
  if (error instanceof Error) {
    return error.message
  }
  
  return 'An unexpected error occurred'
}

/**
 * Retry API request with exponential backoff
 */
export async function retryRequest<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }
  
  throw lastError!
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof APIError) {
    return error.statusCode >= 500 || error.statusCode === 429
  }
  
  return false
}

/**
 * Parse API response
 */
export async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type')
  
  if (contentType?.includes('application/json')) {
    return await response.json()
  }
  
  if (contentType?.includes('text/')) {
    return await response.text() as T
  }
  
  return await response.blob() as T
}

/**
 * Build query string from object
 */
export function buildQueryString(params: Record<string, any>): string {
  return Object.entries(params)
    .filter(([_, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&')
}

/**
 * Rate limit requests
 */
export class RateLimiter {
  private queue: Array<() => Promise<any>> = []
  private processing = false
  
  constructor(
    private maxRequests: number,
    private windowMs: number
  ) {}
  
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await fn()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
      
      if (!this.processing) {
        this.process()
      }
    })
  }
  
  private async process() {
    this.processing = true
    
    while (this.queue.length > 0) {
      const batch = this.queue.splice(0, this.maxRequests)
      await Promise.all(batch.map(fn => fn()))
      
      if (this.queue.length > 0) {
        await new Promise(resolve => setTimeout(resolve, this.windowMs))
      }
    }
    
    this.processing = false
  }
}