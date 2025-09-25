import { useState, useCallback } from 'react'

interface AsyncState<T> {
  data?: T
  loading: boolean
  error?: Error
}

/**
 * Hook for managing async operations
 */
export function useAsync<T>() {
  const [state, setState] = useState<AsyncState<T>>({
    loading: false
  })

  const execute = useCallback(async (asyncFunction: () => Promise<T>) => {
    setState({ loading: true })
    
    try {
      const data = await asyncFunction()
      setState({ data, loading: false })
      return data
    } catch (error) {
      setState({ 
        error: error instanceof Error ? error : new Error('Unknown error'),
        loading: false 
      })
      throw error
    }
  }, [])

  const reset = useCallback(() => {
    setState({ loading: false })
  }, [])

  return {
    ...state,
    execute,
    reset
  }
}