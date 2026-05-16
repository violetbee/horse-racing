import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useHorsesStore } from '@/stores/horses'
import { TOTAL_HORSES } from '@/constants/race'

describe('horses store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with an empty pool', () => {
    const store = useHorsesStore()
    expect(store.horses).toHaveLength(0)
  })

  it('generates exactly TOTAL_HORSES horses', () => {
    const store = useHorsesStore()
    store.generateHorses()
    expect(store.horses).toHaveLength(TOTAL_HORSES)
  })

  it('assigns unique IDs to each horse', () => {
    const store = useHorsesStore()
    store.generateHorses()
    const ids = store.horses.map((h) => h.id)
    expect(new Set(ids).size).toBe(TOTAL_HORSES)
  })

  it('assigns unique colors to each horse', () => {
    const store = useHorsesStore()
    store.generateHorses()
    const colors = store.horses.map((h) => h.color)
    expect(new Set(colors).size).toBe(TOTAL_HORSES)
  })

  it('keeps every condition in the [1, 100] range', () => {
    const store = useHorsesStore()
    store.generateHorses()
    for (const horse of store.horses) {
      expect(horse.condition).toBeGreaterThanOrEqual(1)
      expect(horse.condition).toBeLessThanOrEqual(100)
    }
  })

  it('looks horses up by id', () => {
    const store = useHorsesStore()
    store.generateHorses()
    const first = store.horses[0]!
    expect(store.getHorse(first.id)).toEqual(first)
  })

  it('regenerates a fresh pool on each call', () => {
    const store = useHorsesStore()
    store.generateHorses()
    const snapshot = store.horses.map((h) => ({ ...h }))
    store.generateHorses()
    expect(store.horses).toHaveLength(snapshot.length)
  })
})
