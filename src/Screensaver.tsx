import React, { useCallback } from 'react'
import { useIdleTimer, type UseIdleTimerOptions } from './useIdleTimer'

export interface ScreensaverProps {
  /**
   * The main application content.
   */
  children: React.ReactNode

  /**
   * The screensaver content to display when the user is idle.
   * Can be any valid React node — a video, CSS animation, canvas, etc.
   */
  screensaver: React.ReactNode

  /**
   * Time in milliseconds before the screensaver is displayed.
   * @default 300000 (5 minutes)
   */
  idleTimeout?: number

  /**
   * DOM events that count as user activity and reset the idle timer.
   * @default ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel', 'pointerdown']
   */
  events?: UseIdleTimerOptions['events']

  /**
   * Callback fired when the screensaver activates (user becomes idle).
   */
  onIdle?: () => void

  /**
   * Callback fired when the screensaver deactivates (user becomes active).
   */
  onActive?: () => void

  /**
   * Custom CSS class name applied to the screensaver overlay container.
   */
  className?: string

  /**
   * Custom inline styles applied to the screensaver overlay container.
   */
  style?: React.CSSProperties
}

const defaultOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  zIndex: 9999,
}

export function Screensaver({
  children,
  screensaver,
  idleTimeout,
  events,
  onIdle,
  onActive,
  className,
  style,
}: ScreensaverProps) {
  const { isIdle } = useIdleTimer({
    idleTimeout,
    events,
    onIdle,
    onActive,
  })

  const overlayStyle = style
    ? { ...defaultOverlayStyle, ...style }
    : defaultOverlayStyle

  const handleOverlayInteraction = useCallback(
    (e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => {
      // The underlying document event listeners in useIdleTimer will
      // pick up this interaction and mark the user as active.
      // We stop propagation so the click doesn't pass through to the app.
      e.stopPropagation()
    },
    [],
  )

  return (
    <>
      {children}
      {isIdle && (
        <div
          data-testid="screensaver-overlay"
          className={className}
          style={overlayStyle}
          onClick={handleOverlayInteraction}
          onTouchStart={handleOverlayInteraction}
        >
          {screensaver}
        </div>
      )}
    </>
  )
}
