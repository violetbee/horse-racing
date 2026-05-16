import { onScopeDispose, ref, watch } from 'vue'
import { useHorsesStore } from '@/stores/horses'
import { useRaceStore } from '@/stores/race'
import { calculateFinishTime, toAnimationMs } from '@/utils/race-calculator'
import type { RoundFinish, RoundResult } from '@/types'

/** Visible pause between rounds so the user can read results. */
const ROUND_TRANSITION_MS = 1500

interface HorseRun {
  horseId: number
  durationMs: number
  simulatedSeconds: number
}

type Phase = 'racing' | 'transition'

/**
 * Drives the visual race: schedules horses through each round, advances a
 * per-horse `progress` value reactively, and writes round results back to
 * the race store when each round finishes. Pause/resume is honored by
 * tracking only frames where {@link useRaceStore.isRunning} is true.
 *
 * Mount this once at the root of the racing UI.
 */
export function useRaceEngine() {
  const race = useRaceStore()
  const horsesStore = useHorsesStore()

  /** Per-horse progress in [0, 1] for the currently-running round. */
  const progress = ref<Map<number, number>>(new Map())

  let activeRunners: HorseRun[] = []
  let elapsedMs = 0
  let phase: Phase = 'racing'
  let transitionRemainingMs = 0
  let lastFrameTs: number | null = null
  let rafId: number | null = null

  function startCurrentRound(): void {
    const round = race.rounds[race.currentRoundIndex]
    if (!round) return

    activeRunners = round.horseIds.map((horseId) => {
      const horse = horsesStore.getHorse(horseId)
      const condition = horse?.condition ?? 50
      const simulatedSeconds = calculateFinishTime(condition, round.distance)
      return {
        horseId,
        durationMs: toAnimationMs(simulatedSeconds),
        simulatedSeconds,
      }
    })

    elapsedMs = 0
    progress.value = new Map(activeRunners.map((r) => [r.horseId, 0]))
  }

  function finalizeRound(): void {
    const round = race.currentRound
    if (!round) return

    const finishes: RoundFinish[] = [...activeRunners]
      .sort((a, b) => a.simulatedSeconds - b.simulatedSeconds)
      .map((r, i) => ({
        position: i + 1,
        horseId: r.horseId,
        time: Number(r.simulatedSeconds.toFixed(2)),
      }))

    const result: RoundResult = {
      roundIndex: round.index,
      lap: round.lap,
      distance: round.distance,
      finishes,
    }

    activeRunners = []
    race.recordResult(result)
  }

  function tick(ts: number): void {
    rafId = requestAnimationFrame(tick)

    if (!race.isRunning) {
      lastFrameTs = null
      return
    }

    const delta = lastFrameTs === null ? 0 : ts - lastFrameTs
    lastFrameTs = ts

    if (phase === 'racing') {
      if (activeRunners.length === 0) {
        startCurrentRound()
        return
      }

      elapsedMs += delta

      const next = new Map<number, number>()
      let allDone = true
      for (const runner of activeRunners) {
        const p = Math.min(1, elapsedMs / runner.durationMs)
        next.set(runner.horseId, p)
        if (p < 1) allDone = false
      }
      progress.value = next

      if (allDone) {
        finalizeRound()
        if (!race.isFinished) {
          phase = 'transition'
          transitionRemainingMs = ROUND_TRANSITION_MS
        }
      }
    } else {
      transitionRemainingMs -= delta
      if (transitionRemainingMs <= 0) {
        phase = 'racing'
        startCurrentRound()
      }
    }
  }

  watch(
    () => race.status,
    (status) => {
      if (status === 'idle') {
        activeRunners = []
        progress.value = new Map()
        elapsedMs = 0
        phase = 'racing'
        transitionRemainingMs = 0
        lastFrameTs = null
      }
    },
  )

  rafId = requestAnimationFrame(tick)

  onScopeDispose(() => {
    if (rafId !== null) cancelAnimationFrame(rafId)
  })

  return {
    progress,
  }
}
