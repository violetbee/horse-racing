import { describe, expect, it } from 'vitest'
import { ordinal } from '@/utils/format'

describe('ordinal', () => {
  it('uses st/nd/rd/th for low integers', () => {
    expect(ordinal(1)).toBe('1st')
    expect(ordinal(2)).toBe('2nd')
    expect(ordinal(3)).toBe('3rd')
    expect(ordinal(4)).toBe('4th')
  })

  it('uses "th" for the teens', () => {
    expect(ordinal(11)).toBe('11th')
    expect(ordinal(12)).toBe('12th')
    expect(ordinal(13)).toBe('13th')
  })

  it('keeps the suffix consistent for higher numbers', () => {
    expect(ordinal(21)).toBe('21st')
    expect(ordinal(22)).toBe('22nd')
    expect(ordinal(101)).toBe('101st')
    expect(ordinal(112)).toBe('112th')
  })
})
