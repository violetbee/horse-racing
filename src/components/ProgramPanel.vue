<script setup lang="ts">
import { useHorsesStore } from '@/stores/horses'
import { useRaceStore } from '@/stores/race'
import { ordinal } from '@/utils/format'

const race = useRaceStore()
const horsesStore = useHorsesStore()
</script>

<template>
  <section class="panel program-panel" data-test="program-panel" aria-label="Race program">
    <header class="panel__header">Program</header>
    <div class="panel__body program-panel__body">
      <article
        v-for="round in race.rounds"
        :key="round.index"
        class="round-card"
        :class="{
          'round-card--active': round.status === 'running',
          'round-card--done': round.status === 'completed',
        }"
        :data-test="`program-round-${round.lap}`"
        :aria-current="round.status === 'running' ? 'true' : undefined"
      >
        <header class="round-card__header">
          {{ ordinal(round.lap) }} Lap — {{ round.distance }}m
        </header>
        <ol class="round-card__list">
          <li
            v-for="(id, idx) in round.horseIds"
            :key="id"
            class="round-card__row"
          >
            <span class="round-card__pos">{{ idx + 1 }}</span>
            <span class="round-card__name">{{ horsesStore.getName(id) }}</span>
          </li>
        </ol>
      </article>
      <p v-if="race.rounds.length === 0" class="panel__empty">
        Generate a program to view rounds.
      </p>
    </div>
  </section>
</template>

<style scoped>
.program-panel__body {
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

.round-card--active {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 2px rgb(255 90 31 / 20%);
}

.round-card--done {
  opacity: 0.85;
}

.round-card__header {
  background: var(--color-accent-soft);
  color: var(--color-text);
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
  grid-template-columns: 2rem 1fr;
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
</style>
