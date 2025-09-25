/**
 * Enrichment Performance Configuration
 *
 * Adjust these values based on your API limits and performance needs.
 * Higher values = faster processing but may hit rate limits
 * Lower values = more reliable but slower
 */

export const ENRICHMENT_CONFIG = {
  /**
   * Maximum number of rows to process simultaneously in a single batch
   * Recommended ranges:
   * - Conservative: 10-20 (for strict rate limits)
   * - Balanced: 50-100 (good performance, moderate safety)
   * - Aggressive: 100-500 (maximum speed, may hit rate limits)
   * - Extreme: 500+ (only if you have very high API limits)
   */
  BATCH_SIZE: 200,

  /**
   * Maximum number of concurrent API requests allowed at any time
   * This acts as a throttle to prevent overwhelming the API
   * Recommended ranges:
   * - Conservative: 5-10
   * - Balanced: 20-50
   * - Aggressive: 50-100
   * - Extreme: 100+ (only with enterprise API keys)
   */
  MAX_CONCURRENT: 100,

  /**
   * Delay between batches in milliseconds
   * Helps prevent rate limiting between large batches
   */
  BATCH_DELAY: 100,

  /**
   * Delay between concurrent requests within a batch (milliseconds)
   * Lower = faster, Higher = safer
   */
  REQUEST_DELAY: 50,

  /**
   * Retry configuration for failed requests
   */
  RETRY: {
    MAX_ATTEMPTS: 3,
    INITIAL_DELAY: 1000, // 1 second
    BACKOFF_MULTIPLIER: 2, // Double the delay each retry
  },

  /**
   * Provider-specific rate limits (requests per second)
   * Adjust based on your API plan
   */
  PROVIDER_LIMITS: {
    PERPLEXITY: {
      REQUESTS_PER_SECOND: 20,
      BURST_LIMIT: 50,
    },
    OPENAI: {
      REQUESTS_PER_SECOND: 50,
      BURST_LIMIT: 100,
    },
    ANTHROPIC: {
      REQUESTS_PER_SECOND: 30,
      BURST_LIMIT: 60,
    }
  }
}

// Dynamic configuration based on data size
export function getOptimalConfig(rowCount: number) {
  if (rowCount < 50) {
    // Small dataset - process all at once
    return {
      BATCH_SIZE: rowCount,
      MAX_CONCURRENT: Math.min(rowCount, 50),
      BATCH_DELAY: 0
    }
  } else if (rowCount < 200) {
    // Medium dataset - balanced approach
    return {
      BATCH_SIZE: 100,
      MAX_CONCURRENT: 50,
      BATCH_DELAY: 100
    }
  } else if (rowCount < 1000) {
    // Large dataset - conservative batching
    return {
      BATCH_SIZE: 200,
      MAX_CONCURRENT: 100,
      BATCH_DELAY: 200
    }
  } else {
    // Very large dataset - careful processing
    return {
      BATCH_SIZE: 250,
      MAX_CONCURRENT: 100,
      BATCH_DELAY: 500
    }
  }
}