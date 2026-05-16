<script setup lang="ts">
import { computed } from 'vue'
import { useHorsesStore } from '@/stores/horses'
import { useRaceStore } from '@/stores/race'
import { HORSES_PER_ROUND } from '@/constants/race'
import { ordinal } from '@/utils/format'
import RaceLane from './RaceLane.vue'

const props = defineProps<{
  progress: Map<number, number>
}>()

const race = useRaceStore()
const horsesStore = useHorsesStore()

const lanes = computed(() => {
  const round = race.currentRound
  if (!round) return []
  return round.horseIds.map((horseId, index) => ({
    lane: index + 1,
    horse: horsesStore.getHorse(horseId),
  }))
})

const trackLabel = computed(() => {
  if (race.isFinished) return 'All races completed'
  const round = race.currentRound
  if (!round) return 'Awaiting program'
  return `${ordinal(round.lap)} Lap — ${round.distance}m`
})

function progressFor(horseId: number): number {
  return props.progress.get(horseId) ?? 0
}
</script>

<template>
  <section
    class="panel race-track"
    data-test="race-track"
    aria-label="Race track"
    :aria-busy="race.isRunning"
  >
    <header class="panel__header race-track__header">
      <span>{{ trackLabel }}</span>
      <span class="race-track__finish">FINISH</span>
    </header>

    <div class="race-track__body">
      <template v-if="lanes.length > 0">
        <RaceLane
          v-for="entry in lanes"
          :key="entry.lane"
          :lane="entry.lane"
          :horse="entry.horse!"
          :progress="progressFor(entry.horse?.id ?? -1)"
        />
      </template>
      <div v-else class="race-track__empty">
        <p>{{ HORSES_PER_ROUND }}-lane track ready. Generate a program to begin.</p>
      </div>

      <div class="race-track__finish-line" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
.race-track {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.race-track__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.race-track__finish {
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: #fff;
  background: var(--color-accent);
  border-radius: 4px;
  padding: 0.15rem 0.5rem;
}

.race-track__body {
  position: relative;
  flex: 1;
  background: linear-gradient(
    180deg,
    var(--color-surface-alt) 0%,
    var(--color-surface) 100%
  );
  padding: 0.25rem 0.5rem 0.25rem 0;
}

.race-track__finish-line {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0.5rem;
  width: 6px;
  background: repeating-linear-gradient(
    0deg,
    #000 0 8px,
    #fff 8px 16px
  );
  pointer-events: none;
}

.race-track__empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}
</style>
