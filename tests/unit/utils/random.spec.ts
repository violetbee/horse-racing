import { describe, expect, it, vi } from 'vitest'
import { randomInt, sampleUnique } from '@/utils/random'

describe('randomInt', () => {
  it('returns the only value possible when min == max', () => {
    expect(randomInt(7, 7)).toBe(7)
  })

  it('returns the min when Math.random returns 0', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0)
    expect(randomInt(1, 100)).toBe(1)
  })

  it('returns the max when Math.random returns nearly 1', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.9999999)
    expect(randomInt(1, 100)).toBe(100)
  })
})

describe('sampleUnique', () => {
  it('returns the requested number of items', () => {
    const result = sampleUnique([1, 2, 3, 4, 5], 3)
    expect(result).toHaveLength(3)
  })

  it('never returns duplicates', () => {
    const result = sampleUnique([1, 2, 3, 4, 5], 5)
    expect(new Set(result).size).toBe(5)
  })

  it('throws when count exceeds the pool size', () => {
    expect(() => sampleUnique([1, 2], 5)).toThrow()
  })

  it('does not mutate the source array', () => {
    const source = [1, 2, 3, 4]
    const snapshot = [...source]
    sampleUnique(source, 2)
    expect(source).toEqual(snapshot)
  })
})
