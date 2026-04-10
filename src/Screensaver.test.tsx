import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import React from 'react'
import { Screensaver } from './Screensaver'

describe('Screensaver', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should render children', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    expect(screen.getByText('App Content')).toBeInTheDocument()
  })

  it('should not show screensaver initially', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    expect(screen.queryByText('Screensaver Content')).not.toBeInTheDocument()
  })

  it('should show screensaver after idle timeout', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByText('Screensaver Content')).toBeInTheDocument()
  })

  it('should hide screensaver when user becomes active', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('Screensaver Content')).toBeInTheDocument()

    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })
    expect(screen.queryByText('Screensaver Content')).not.toBeInTheDocument()
  })

  it('should render screensaver overlay with correct default styles', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    const overlay = screen.getByTestId('screensaver-overlay')
    expect(overlay.style.position).toBe('fixed')
    expect(overlay.style.top).toBe('0px')
    expect(overlay.style.left).toBe('0px')
    expect(overlay.style.width).toBe('100%')
    expect(overlay.style.height).toBe('100%')
    expect(overlay.style.zIndex).toBe('9999')
  })

  it('should apply custom className to the overlay', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
        className="my-screensaver"
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    const overlay = screen.getByTestId('screensaver-overlay')
    expect(overlay.className).toBe('my-screensaver')
  })

  it('should merge custom styles with default overlay styles', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
        style={{ backgroundColor: 'black' }}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    const overlay = screen.getByTestId('screensaver-overlay')
    expect(overlay.style.backgroundColor).toBe('black')
    expect(overlay.style.position).toBe('fixed')
  })

  it('should call onIdle and onActive callbacks', () => {
    const onIdle = vi.fn()
    const onActive = vi.fn()

    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
        onIdle={onIdle}
        onActive={onActive}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onIdle).toHaveBeenCalledTimes(1)

    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove'))
    })
    expect(onActive).toHaveBeenCalledTimes(1)
  })

  it('should keep children visible when screensaver is active', () => {
    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<div>Screensaver Content</div>}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    // Children should still be in the DOM (screensaver is an overlay)
    expect(screen.getByText('App Content')).toBeInTheDocument()
    expect(screen.getByText('Screensaver Content')).toBeInTheDocument()
  })

  it('should accept any React node as screensaver', () => {
    const VideoScreensaver = () => (
      <video data-testid="video-screensaver" autoPlay loop>
        <source src="screensaver.mp4" type="video/mp4" />
      </video>
    )

    render(
      <Screensaver
        idleTimeout={1000}
        screensaver={<VideoScreensaver />}
      >
        <div>App Content</div>
      </Screensaver>,
    )

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByTestId('video-screensaver')).toBeInTheDocument()
  })
})
