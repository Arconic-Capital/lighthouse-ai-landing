/**
 * Simple in-memory cache for API responses
 * Helps reduce redundant API calls and improve response times
 */

interface CacheEntry {
  value: any
  timestamp: number
  ttl: number
}

class APICache {
  private cache: Map<string, CacheEntry> = new Map()
  private readonly defaultTTL = 5 * 60 * 1000 // 5 minutes default

  /**
   * Generate a cache key from request parameters
   */
  generateKey(params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .reduce((acc, key) => {
        if (params[key] !== undefined && params[key] !== null) {
          acc[key] = params[key]
        }
        return acc
      }, {} as Record<string, any>)

    return JSON.stringify(sortedParams)
  }

  /**
   * Get cached value if available and not expired
   */
  get(key: string): any | null {
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    const now = Date.now()
    const isExpired = now - entry.timestamp > entry.ttl

    if (isExpired) {
      this.cache.delete(key)
      return null
    }

    return entry.value
  }

  /**
   * Set cache value with optional TTL
   */
  set(key: string, value: any, ttl?: number): void {
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL
    })

    // Clean up old entries periodically
    if (this.cache.size > 1000) {
      this.cleanup()
    }
  }

  /**
   * Clear specific cache entry
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Remove expired entries
   */
  private cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    }
  }
}

// Export singleton instance
export const apiCache = new APICache()

// Helper function for cached API calls
export async function withCache<T>(
  cacheKey: string,
  fetchFn: () => Promise<T>,
  ttl?: number
): Promise<T> {
  // Check cache first
  const cached = apiCache.get(cacheKey)
  if (cached !== null) {
    console.log(`[Cache] Hit for key: ${cacheKey.substring(0, 50)}...`)
    return cached as T
  }

  // Fetch if not cached
  console.log(`[Cache] Miss for key: ${cacheKey.substring(0, 50)}...`)
  const result = await fetchFn()

  // Store in cache
  apiCache.set(cacheKey, result, ttl)

  return result
}