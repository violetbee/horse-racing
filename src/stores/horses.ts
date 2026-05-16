import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Horse } from '@/types'
import { HORSE_COLORS, HORSE_NAMES, TOTAL_HORSES } from '@/constants/race'
import { randomInt } from '@/utils/random'

/**
 * Owns the pool of 20 racing horses. The pool is generated once on first
 * access and can be regenerated explicitly (e.g. via a future "shuffle"
 * action). Horses are kept in a Map keyed by id for O(1) lookup from race
 * results.
 */
export const useHorsesStore = defineStore('horses', () => {
  const horses = ref<Horse[]>([])

  function generateHorses(): void {
    const pool: Horse[] = []
    for (let i = 0; i < TOTAL_HORSES; i += 1) {
      pool.push({
        id: i + 1,
        name: HORSE_NAMES[i] ?? `Horse ${i + 1}`,
        color: HORSE_COLORS[i] ?? '#000000',
        condition: randomInt(1, 100),
      })
    }
    horses.value = pool
  }

  const horsesById = computed<Map<number, Horse>>(() => {
    const map = new Map<number, Horse>()
    for (const horse of horses.value) map.set(horse.id, horse)
    return map
  })

  function getHorse(id: number): Horse | undefined {
    return horsesById.value.get(id)
  }

  /**
   * Resolves a horse's display name, falling back to a `#id` placeholder
   * when the pool hasn't been generated yet (e.g. in tests).
   */
  function getName(id: number): string {
    return horsesById.value.get(id)?.name ?? `#${id}`
  }

  return {
    horses,
    horsesById,
    generateHorses,
    getHorse,
    getName,
  }
})
