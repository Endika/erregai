import { beforeEach } from 'vitest'

// jsdom answers matchMedia against a 1024 px viewport, which is the desktop
// layout; a test that boots the shell gets the phone one unless it stubs its own.
beforeEach(() => {
  if (typeof window === 'undefined') return
  window.matchMedia = (() => ({
    matches: false,
    addEventListener: () => {},
  })) as unknown as typeof window.matchMedia
})
