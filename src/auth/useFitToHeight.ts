import { useSyncExternalStore } from 'react'

// Height of the design mock. Shorter windows scale the page down to match.
const DESIGN_HEIGHT = 900
// Below this the text gets too small to read, so the page scrolls instead.
const MIN_ZOOM = 0.6

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

export function useFitToHeight() {
  return useSyncExternalStore(subscribe, () =>
    Math.max(MIN_ZOOM, Math.min(1, window.innerHeight / DESIGN_HEIGHT)),
  )
}
