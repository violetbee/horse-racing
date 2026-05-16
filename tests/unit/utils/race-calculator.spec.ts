import { describe, expect, it } from 'vitest'
import { calculateFinishTime, toAnimationMs } from '@/utils/race-calculator'

describe('calculateFinishTime', () => {
  const noVariance = () => 0.5 // midpoint => variance factor = 1.0

  it('returns a faster time for a higher-condition horse over the same distance', () => {
    const slow = calculateFinishTime(10, 1200, noVariance)
    const fast = calculateFinishTime(90, 1200, noVariance)
    expect(fast).toBeLessThan(slow)
  })

  it('scales linearly with distance for the same condition', () => {
    const short = calculateFinishTime(50, 1000, noVariance)
    const long = calculateFinishTime(50, 2000, noVariance)
    expect(long / short).toBeCloseTo(2, 5)
  })

  it('clamps condition to the [1, 100] range', () => {
    const tooLow = calculateFinishTime(-5, 1200, noVariance)
    const minimum = calculateFinishTime(1, 1200, noVariance)
    expect(tooLow).toBeCloseTo(minimum, 5)

    const tooHigh = calculateFinishTime(500, 1200, noVariance)
    const maximum = calculateFinishTime(100, 1200, noVariance)
    expect(tooHigh).toBeCloseTo(maximum, 5)
  })

  it('introduces a tighter bound at the extremes of variance', () => {
    const minVariance = calculateFinishTime(50, 1500, () => 0)
    const maxVariance = calculateFinishTime(50, 1500, () => 1)
    expect(maxVariance).toBeGreaterThan(minVariance)
  })
})

describe('toAnimationMs', () => {
  it('converts seconds to scaled milliseconds', () => {
    expect(toAnimationMs(10)).toBeGreaterThan(0)
  })
})
