<script setup lang="ts">
import { computed } from 'vue'
import { useRaceStore } from '@/stores/race'
import { useHorsesStore } from '@/stores/horses'

const race = useRaceStore()
const horsesStore = useHorsesStore()

const startLabel = computed(() => {
  if (race.isRunning) return 'PAUSE'
  if (race.isPaused) return 'RESUME'
  if (race.isFinished) return 'FINISHED'
  return 'START'
})

const startDisabled = computed(() => !race.hasProgram || race.isFinished)

function onGenerate(): void {
  if (horsesStore.horses.length === 0) horsesStore.generateHorses()
  race.generateProgram()
}

function onToggle(): void {
  race.toggle()
}
</script>

<template>
  <header class="app-header">
    <h1 class="app-header__title">Horse Racing</h1>

    <div class="app-header__actions">
      <button
        type="button"
        class="btn btn--secondary"
        data-test="generate-button"
        @click="onGenerate"
      >
        GENERATE PROGRAM
      </button>
      <button
        type="button"
        class="btn btn--primary"
        data-test="start-button"
        :disabled="startDisabled"
        :aria-pressed="race.isRunning"
        :aria-label="`${startLabel} race`"
        @click="onToggle"
      >
        {{ startLabel }}
      </button>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.25rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 4%);
}

.app-header__title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
  color: var(--color-text);
}

.app-header__actions {
  display: flex;
  gap: 0.75rem;
}

.btn {
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0.55rem 1.1rem;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    transform 120ms ease;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn:not(:disabled):active {
  transform: translateY(1px);
}

.btn--primary {
  background: var(--color-accent);
  color: #fff;
}

.btn--primary:not(:disabled):hover {
  background: var(--color-accent-hover);
}

.btn--secondary {
  background: var(--color-surface);
  color: var(--color-text);
  border-color: var(--color-border-strong);
}

.btn--secondary:hover {
  background: var(--color-surface-hover);
}
</style>
