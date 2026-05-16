<script setup lang="ts">
import { useHorsesStore } from '@/stores/horses'
import { useRaceStore } from '@/stores/race'
import { ordinal } from '@/utils/format'

const race = useRaceStore()
const horsesStore = useHorsesStore()
</script>

<template>
  <section
    class="panel results-panel"
    data-test="results-panel"
    aria-label="Race results"
    aria-live="polite"
  >
    <header class="panel__header">Results</header>
    <div class="panel__body results-panel__body">
      <article
        v-for="result in race.results"
        :key="result.roundIndex"
        class="round-card round-card--done"
        :data-test="`results-round-${result.lap}`"
      >
        <header class="round-card__header">
          {{ ordinal(result.lap) }} Lap — {{ result.distance }}m
        </header>
        <ol class="round-card__list">
          <li
            v-for="finish in result.finishes"
            :key="finish.horseId"
            class="round-card__row"
          >
            <span class="round-card__pos">{{ finish.position }}</span>
            <span class="round-card__name">{{ horsesStore.getName(finish.horseId) }}</span>
            <span class="round-card__time">{{ finish.time.toFixed(2) }}s</span>
          </li>
        </ol>
      </article>
      <p v-if="race.results.length === 0" class="panel__empty">
        Results will appear here as each round completes.
      </p>
    </div>
  </section>
</template>

<style scoped>
.results-panel__body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.round-card {
  border: 1px solid var(--color-border);
  border-radius: 6px;
  overflow: hidden;
  background: var(--color-surface);
}

.round-card__header {
  background: var(--color-accent-soft);
  font-weight: 600;
  font-size: 0.78rem;
  padding: 0.35rem 0.65rem;
}

.round-card__list {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.78rem;
}

.round-card__row {
  display: grid;
  grid-template-columns: 2rem 1fr auto;
  gap: 0.5rem;
  padding: 0.25rem 0.65rem;
  border-bottom: 1px solid var(--color-border);
}

.round-card__row:last-child {
  border-bottom: none;
}

.round-card__pos {
  color: var(--color-text-muted);
  text-align: right;
}

.round-card__time {
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
