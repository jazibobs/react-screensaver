# react-screensaver

A React component that displays a fully customisable screensaver after a period of user inactivity. Perfect for kiosks, digital signage, interactive displays, and any application where you want to show an idle screen.

## Features

- 🕐 **Configurable idle timeout** — set any duration before the screensaver activates
- 🎨 **Fully customisable screensaver** — use a looping video, CSS animation, HTML5 canvas, or any React component
- 🖱️ **Automatic activity detection** — listens for mouse, keyboard, touch, scroll, and pointer events
- ⏸️ **Pause / Resume / Reset** — programmatic control via the `useIdleTimer` hook
- 📦 **Lightweight** — zero dependencies beyond React
- 🔒 **TypeScript** — full type definitions included

## Installation

```bash
npm install react-screensaver
```

```bash
yarn add react-screensaver
```

## Quick Start

Wrap your application with the `<Screensaver>` component and pass your screensaver content:

```tsx
import { Screensaver } from 'react-screensaver'

function App() {
  return (
    <Screensaver
      idleTimeout={300000} // 5 minutes
      screensaver={<MyScreensaver />}
    >
      <YourApp />
    </Screensaver>
  )
}

function MyScreensaver() {
  return (
    <div style={{ background: 'black', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <h1 style={{ color: 'white', fontSize: '4rem' }}>Touch to begin</h1>
    </div>
  )
}
```

When the user is idle for the configured duration, the screensaver is displayed as a full-screen overlay. Any user interaction (mouse movement, key press, touch, scroll) will dismiss the screensaver and reset the timer.

## API

### `<Screensaver>` Component

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | *required* | Your main application content |
| `screensaver` | `ReactNode` | *required* | Content to display when idle (video, animation, canvas, etc.) |
| `idleTimeout` | `number` | `300000` (5 min) | Time in milliseconds before the screensaver activates |
| `events` | `(keyof DocumentEventMap)[]` | See below | DOM events that count as user activity |
| `onIdle` | `() => void` | — | Callback fired when the screensaver activates |
| `onActive` | `() => void` | — | Callback fired when the screensaver deactivates |
| `className` | `string` | — | CSS class applied to the screensaver overlay |
| `style` | `CSSProperties` | — | Inline styles merged with the default overlay styles |

**Default events:** `mousemove`, `mousedown`, `keydown`, `touchstart`, `scroll`, `wheel`, `pointerdown`

### `useIdleTimer` Hook

For advanced use cases where you want full control over idle behaviour without the overlay UI:

```tsx
import { useIdleTimer } from 'react-screensaver'

function App() {
  const { isIdle, reset, pause, resume } = useIdleTimer({
    idleTimeout: 60000, // 1 minute
    onIdle: () => console.log('User is idle'),
    onActive: () => console.log('User is active'),
  })

  return (
    <div>
      <p>User is {isIdle ? 'idle' : 'active'}</p>
      <button onClick={reset}>Reset Timer</button>
      <button onClick={pause}>Pause Timer</button>
      <button onClick={resume}>Resume Timer</button>
    </div>
  )
}
```

#### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `idleTimeout` | `number` | `300000` (5 min) | Time in ms before the user is considered idle |
| `events` | `(keyof DocumentEventMap)[]` | See above | DOM events that reset the idle timer |
| `onIdle` | `() => void` | — | Called when the user becomes idle |
| `onActive` | `() => void` | — | Called when the user becomes active after being idle |

#### Return Value

| Property | Type | Description |
|----------|------|-------------|
| `isIdle` | `boolean` | Whether the user is currently idle |
| `reset` | `() => void` | Reset the timer and mark the user as active |
| `pause` | `() => void` | Pause the idle timer |
| `resume` | `() => void` | Resume the idle timer |

## Examples

### Video Screensaver

```tsx
<Screensaver
  idleTimeout={120000}
  screensaver={
    <video
      autoPlay
      loop
      muted
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    >
      <source src="/screensaver.mp4" type="video/mp4" />
    </video>
  }
>
  <App />
</Screensaver>
```

### CSS Animation Screensaver

```tsx
<Screensaver
  idleTimeout={60000}
  className="screensaver-overlay"
  screensaver={
    <div className="bouncing-logo">
      <img src="/logo.svg" alt="Logo" />
    </div>
  }
>
  <App />
</Screensaver>
```

### With Callbacks

```tsx
<Screensaver
  idleTimeout={300000}
  screensaver={<IdleScreen />}
  onIdle={() => {
    // Pause background processes, analytics, etc.
    analytics.track('screensaver_activated')
  }}
  onActive={() => {
    // Resume background processes
    analytics.track('screensaver_dismissed')
  }}
>
  <App />
</Screensaver>
```

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint
npm run lint

# Build
npm run build
```

## License

MIT © [Jared Rigby](https://github.com/jazibobs)
