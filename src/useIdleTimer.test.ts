import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useIdleTimer } from './useIdleTimer'

describe('useIdleTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should start as not idle', () => {
    const { result } = renderHook(() => useIdleTimer({ idleTimeout: 1000 }))
    expect(result.current.isIdle).toBe(false)
  })

  it('should become idle after the timeout', () => {
    const { result } = renderHook(() => useIdleTimer({ idleTimeout: 1000 }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.isIdle).toBe(true)
  })

  it('should reset idle state on user activity', () => {
    const { result } = renderHook(() => useIdleTimer({ idleTimeout: 1000 }))

    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(result.current.isIdle).toBe(false)

    // Simulate user activity
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })

    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(result.current.isIdle).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.isIdle).toBe(true)
  })

  it('should call onIdle when user becomes idle', () => {
    const onIdle = vi.fn()
    renderHook(() => useIdleTimer({ idleTimeout: 1000, onIdle }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it('should call onActive when user returns from idle', () => {
    const onActive = vi.fn()
    renderHook(() => useIdleTimer({ idleTimeout: 1000, onActive }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })

    expect(onActive).toHaveBeenCalledTimes(1)
  })

  it('should not call onActive if user was not idle', () => {
    const onActive = vi.fn()
    renderHook(() => useIdleTimer({ idleTimeout: 1000, onActive }))

    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })

    expect(onActive).not.toHaveBeenCalled()
  })

  it('should reset the timer with reset()', () => {
    const { result } = renderHook(() => useIdleTimer({ idleTimeout: 1000 }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.isIdle).toBe(true)

    act(() => {
      result.current.reset()
    })
    expect(result.current.isIdle).toBe(false)
  })

  it('should pause and resume the timer', () => {
    const { result } = renderHook(() => useIdleTimer({ idleTimeout: 1000 }))

    act(() => {
      result.current.pause()
    })

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(result.current.isIdle).toBe(false)

    act(() => {
      result.current.resume()
    })

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.isIdle).toBe(true)
  })

  it('should ignore activity events when paused', () => {
    const { result } = renderHook(() => useIdleTimer({ idleTimeout: 1000 }))

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.isIdle).toBe(true)

    act(() => {
      result.current.pause()
    })

    // Activity while paused should not reset idle state
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })
    expect(result.current.isIdle).toBe(true)
  })

  it('should use custom events', () => {
    const { result } = renderHook(() =>
      useIdleTimer({ idleTimeout: 1000, events: ['click'] }),
    )

    act(() => {
      vi.advanceTimersByTime(999)
    })

    // mousemove should NOT reset the timer since we only listen for click
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.isIdle).toBe(true)

    // click SHOULD reset the timer
    act(() => {
      document.dispatchEvent(new MouseEvent('click'))
    })
    expect(result.current.isIdle).toBe(false)
  })

  it('should default to 5 minutes timeout', () => {
    const { result } = renderHook(() => useIdleTimer())

    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000 - 1)
    })
    expect(result.current.isIdle).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.isIdle).toBe(true)
  })

  it('should clean up event listeners on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener')
    const { unmount } = renderHook(() =>
      useIdleTimer({ idleTimeout: 1000 }),
    )

    unmount()

    // Should have removed listeners for all default events
    expect(removeEventListenerSpy).toHaveBeenCalled()
    removeEventListenerSpy.mockRestore()
  })
})
