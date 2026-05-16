import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useRaceStore } from '@/stores/race'
import { useHorsesStore } from '@/stores/horses'
import { HORSES_PER_ROUND, ROUND_DISTANCES, TOTAL_ROUNDS } from '@/constants/race'
import type { RoundResult } from '@/types'

function buildResult(roundIndex: number, distance: number, horseIds: readonly number[]): RoundResult {
  return {
    roundIndex,
    lap: roundIndex + 1,
    distance,
    finishes: horseIds.map((horseId, i) => ({
      position: i + 1,
      horseId,
      time: 10 + i,
    })),
  }
}

describe('race store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('generateProgram', () => {
    it('creates the expected number of rounds', () => {
      const race = useRaceStore()
      race.generateProgram()
      expect(race.rounds).toHaveLength(TOTAL_ROUNDS)
    })

    it('uses the prescribed distances in order', () => {
      const race = useRaceStore()
      race.generateProgram()
      expect(race.rounds.map((r) => r.distance)).toEqual([...ROUND_DISTANCES])
    })

    it('assigns 10 unique horses to each round', () => {
      const race = useRaceStore()
      race.generateProgram()
      for (const round of race.rounds) {
        expect(round.horseIds).toHaveLength(HORSES_PER_ROUND)
        expect(new Set(round.horseIds).size).toBe(HORSES_PER_ROUND)
      }
    })

    it('auto-generates the horse pool when missing', () => {
      const race = useRaceStore()
      const horses = useHorsesStore()
      expect(horses.horses).toHaveLength(0)
      race.generateProgram()
      expect(horses.horses.length).toBeGreaterThan(0)
    })

    it('resets results when called again', () => {
      const race = useRaceStore()
      race.generateProgram()
      race.recordResult(buildResult(0, race.rounds[0]!.distance, race.rounds[0]!.horseIds))
      expect(race.results).toHaveLength(1)
      race.generateProgram()
      expect(race.results).toHaveLength(0)
      expect(race.currentRoundIndex).toBe(0)
    })
  })

  describe('lifecycle', () => {
    it('transitions through start → pause → resume → completion', () => {
      const race = useRaceStore()
      race.generateProgram()
      expect(race.status).toBe('idle')

      race.start()
      expect(race.isRunning).toBe(true)

      race.pause()
      expect(race.isPaused).toBe(true)

      race.resume()
      expect(race.isRunning).toBe(true)
    })

    it('toggle flips between running and paused, and starts from idle', () => {
      const race = useRaceStore()
      race.generateProgram()
      race.toggle()
      expect(race.isRunning).toBe(true)
      race.toggle()
      expect(race.isPaused).toBe(true)
      race.toggle()
      expect(race.isRunning).toBe(true)
    })

    it('cannot start without a program', () => {
      const race = useRaceStore()
      race.start()
      expect(race.status).toBe('idle')
    })

    it('records results sequentially and advances rounds', () => {
      const race = useRaceStore()
      race.generateProgram()
      race.start()

      race.recordResult(buildResult(0, race.rounds[0]!.distance, race.rounds[0]!.horseIds))
      expect(race.results).toHaveLength(1)
      expect(race.currentRoundIndex).toBe(1)
      expect(race.rounds[0]!.status).toBe('completed')
      expect(race.rounds[1]!.status).toBe('running')
    })

    it('marks the race completed after the final round result is recorded', () => {
      const race = useRaceStore()
      race.generateProgram()
      race.start()

      for (let i = 0; i < TOTAL_ROUNDS; i += 1) {
        const round = race.rounds[i]!
        race.recordResult(buildResult(i, round.distance, round.horseIds))
      }
      expect(race.isFinished).toBe(true)
      expect(race.results).toHaveLength(TOTAL_ROUNDS)
    })

    it('reset clears all state', () => {
      const race = useRaceStore()
      race.generateProgram()
      race.start()
      race.reset()
      expect(race.rounds).toHaveLength(0)
      expect(race.results).toHaveLength(0)
      expect(race.status).toBe('idle')
    })
  })
})
