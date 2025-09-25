import { useEffect, useRef } from 'react'

/**
 * Hook for adding event listeners to elements
 */
export function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element?: HTMLElement | Window | null,
  options?: boolean | AddEventListenerOptions
) {
  const savedHandler = useRef(handler)

  useEffect(() => {
    savedHandler.current = handler
  }, [handler])

  useEffect(() => {
    const targetElement = element ?? window
    if (!targetElement?.addEventListener) return

    const eventListener = (event: WindowEventMap[K]) => savedHandler.current(event)
    targetElement.addEventListener(eventName, eventListener as EventListener, options)

    return () => {
      targetElement.removeEventListener(eventName, eventListener as EventListener, options)
    }
  }, [eventName, element, options])
}