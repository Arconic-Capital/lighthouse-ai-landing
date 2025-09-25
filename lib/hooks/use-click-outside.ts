import { useEffect, useRef } from 'react'

/**
 * Hook that detects clicks outside of the specified element
 */
export function useClickOutside<T extends HTMLElement = HTMLDivElement>(
  handler: () => void,
  excludeElements?: HTMLElement[]
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return
      }

      if (excludeElements?.some(el => el.contains(event.target as Node))) {
        return
      }

      handler()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside as any)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside as any)
    }
  }, [handler, excludeElements])

  return ref
}