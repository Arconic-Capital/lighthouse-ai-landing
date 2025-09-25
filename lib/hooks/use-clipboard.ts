import { useState, useCallback } from 'react'

/**
 * Hook for clipboard operations
 */
export function useClipboard(timeout = 2000) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setError(null)
      
      setTimeout(() => {
        setCopied(false)
      }, timeout)
    } catch (err) {
      setCopied(false)
      setError(err instanceof Error ? err : new Error('Failed to copy'))
    }
  }, [timeout])

  const readFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText()
      setError(null)
      return text
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to read clipboard'))
      return null
    }
  }, [])

  return {
    copyToClipboard,
    readFromClipboard,
    copied,
    error
  }
}