import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  // Deterministic randomness for tests that don't set their own seed.
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
})

afterEach(() => {
  vi.restoreAllMocks()
})
