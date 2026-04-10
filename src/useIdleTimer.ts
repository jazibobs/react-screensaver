import { useEffect, useRef, useCallback, useState } from 'react'

const DEFAULT_EVENTS: (keyof DocumentEventMap)[] = [
  'mousemove',
  'mousedown',
  'keydown',
  'touchstart',
  'scroll',
  'wheel',
  'pointerdown',
]

const DEFAULT_IDLE_TIMEOUT = 5 * 60 * 1000 // 5 minutes

export interface UseIdleTimerOptions {
  /**
   * Time in milliseconds before the user is considered idle.
   * @default 300000 (5 minutes)
   */
  idleTimeout?: number

  /**
   * DOM events that reset the idle timer.
   * @default ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel', 'pointerdown']
   */
  events?: (keyof DocumentEventMap)[]

  /**
   * Callback fired when the user becomes idle.
   */
  onIdle?: () => void

  /**
   * Callback fired when the user becomes active after being idle.
   */
  onActive?: () => void
}

export interface UseIdleTimerReturn {
  /** Whether the user is currently idle */
  isIdle: boolean

  /** Reset the idle timer manually */
  reset: () => void

  /** Pause the idle timer */
  pause: () => void

  /** Resume the idle timer */
  resume: () => void
}

export function useIdleTimer({
  idleTimeout = DEFAULT_IDLE_TIMEOUT,
  events = DEFAULT_EVENTS,
  onIdle,
  onActive,
}: UseIdleTimerOptions = {}): UseIdleTimerReturn {
  const [isIdle, setIsIdle] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pausedRef = useRef(false)
  const onIdleRef = useRef(onIdle)
  const onActiveRef = useRef(onActive)

  // Keep callback refs up to date without triggering re-renders
  useEffect(() => {
    onIdleRef.current = onIdle
  }, [onIdle])

  useEffect(() => {
    onActiveRef.current = onActive
  }, [onActive])

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    clearTimer()
    timerRef.current = setTimeout(() => {
      setIsIdle(true)
      onIdleRef.current?.()
    }, idleTimeout)
  }, [idleTimeout, clearTimer])

  const handleActivity = useCallback(() => {
    if (pausedRef.current) return

    setIsIdle((prev) => {
      if (prev) {
        onActiveRef.current?.()
      }
      return false
    })

    startTimer()
  }, [startTimer])

  const reset = useCallback(() => {
    setIsIdle(false)
    pausedRef.current = false
    startTimer()
  }, [startTimer])

  const pause = useCallback(() => {
    pausedRef.current = true
    clearTimer()
  }, [clearTimer])

  const resume = useCallback(() => {
    pausedRef.current = false
    startTimer()
  }, [startTimer])

  useEffect(() => {
    // Start the timer on mount
    startTimer()

    // Attach event listeners
    const handler = () => handleActivity()
    for (const event of events) {
      document.addEventListener(event, handler, { passive: true })
    }

    return () => {
      clearTimer()
      for (const event of events) {
        document.removeEventListener(event, handler)
      }
    }
  }, [events, startTimer, handleActivity, clearTimer])

  return { isIdle, reset, pause, resume }
}
