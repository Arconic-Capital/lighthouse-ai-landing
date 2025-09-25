import { useEffect, useRef, useState } from 'react'

interface UseIntersectionObserverOptions extends IntersectionObserverInit {
  freezeOnceVisible?: boolean
}

/**
 * Hook for intersection observer API
 */
export function useIntersectionObserver(
  options?: UseIntersectionObserverOptions
): [React.RefObject<HTMLDivElement>, IntersectionObserverEntry | undefined] {
  const { threshold = 0, root = null, rootMargin = '0%', freezeOnceVisible = false } = options || {}
  const elementRef = useRef<HTMLDivElement>(null)
  const [entry, setEntry] = useState<IntersectionObserverEntry>()
  const frozen = useRef(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return
    if (frozen.current && freezeOnceVisible) return

    const observerCallback = ([entry]: IntersectionObserverEntry[]) => {
      setEntry(entry)
      if (entry.isIntersecting && freezeOnceVisible) {
        frozen.current = true
      }
    }

    const observer = new IntersectionObserver(observerCallback, {
      threshold,
      root,
      rootMargin
    })

    observer.observe(element)

    return () => {
      observer.unobserve(element)
    }
  }, [threshold, root, rootMargin, freezeOnceVisible])

  return [elementRef, entry]
}