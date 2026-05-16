import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { RaceRound, RaceStatus, RoundResult } from '@/types'
import { HORSES_PER_ROUND, ROUND_DISTANCES } from '@/constants/race'
import { sampleUnique } from '@/utils/random'
import { useHorsesStore } from './horses'

/**
 * Race state machine and program data. Animation/timing concerns live in
 * `useRaceEngine` — this store only tracks what is scheduled, what is in
 * progress, and what has finished.
 */
export const useRaceStore = defineStore('race', () => {
  const rounds = ref<RaceRound[]>([])
  const results = ref<RoundResult[]>([])
  const currentRoundIndex = ref(0)
  const status = ref<RaceStatus>('idle')

  const hasProgram = computed(() => rounds.value.length > 0)
  const currentRound = computed<RaceRound | null>(
    () => rounds.value[currentRoundIndex.value] ?? null,
  )
  const isFinished = computed(() => status.value === 'completed')
  const isRunning = computed(() => status.value === 'running')
  const isPaused = computed(() => status.value === 'paused')

  /**
   * Generate a fresh 6-round program. Requires the horse pool to be
   * populated; if it isn't, it will be auto-generated.
   */
  function generateProgram(): void {
    const horsesStore = useHorsesStore()
    if (horsesStore.horses.length === 0) {
      horsesStore.generateHorses()
    }
    const horseIds = horsesStore.horses.map((h) => h.id)

    rounds.value = ROUND_DISTANCES.map((distance, index) => ({
      index,
      lap: index + 1,
      distance,
      horseIds: sampleUnique(horseIds, HORSES_PER_ROUND).sort((a, b) => a - b),
      status: 'pending',
    }))
    results.value = []
    currentRoundIndex.value = 0
    status.value = 'idle'
  }

  function start(): void {
    if (!hasProgram.value) return
    status.value = 'running'
    const round = rounds.value[currentRoundIndex.value]
    if (round && round.status === 'pending') round.status = 'running'
  }

  function pause(): void {
    if (status.value === 'running') status.value = 'paused'
  }

  function resume(): void {
    if (status.value === 'paused') status.value = 'running'
  }

  function toggle(): void {
    if (status.value === 'running') pause()
    else if (status.value === 'paused' || status.value === 'idle') start()
  }

  function recordResult(result: RoundResult): void {
    results.value.push(result)
    const round = rounds.value[result.roundIndex]
    if (round) round.status = 'completed'

    if (currentRoundIndex.value < rounds.value.length - 1) {
      currentRoundIndex.value += 1
      const next = rounds.value[currentRoundIndex.value]
      if (next) next.status = 'running'
    } else {
      status.value = 'completed'
    }
  }

  function reset(): void {
    rounds.value = []
    results.value = []
    currentRoundIndex.value = 0
    status.value = 'idle'
  }

  return {
    rounds,
    results,
    currentRoundIndex,
    status,
    hasProgram,
    currentRound,
    isFinished,
    isRunning,
    isPaused,
    generateProgram,
    start,
    pause,
    resume,
    toggle,
    recordResult,
    reset,
  }
})
