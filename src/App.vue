<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import HorseList from '@/components/HorseList.vue'
import RaceTrack from '@/components/RaceTrack.vue'
import ProgramPanel from '@/components/ProgramPanel.vue'
import ResultsPanel from '@/components/ResultsPanel.vue'
import { useHorsesStore } from '@/stores/horses'
import { useRaceEngine } from '@/composables/useRaceEngine'

const horsesStore = useHorsesStore()
const { progress } = useRaceEngine()

onMounted(() => {
  if (horsesStore.horses.length === 0) horsesStore.generateHorses()
})
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="app__main">
      <HorseList class="app__panel app__panel--list" />
      <RaceTrack class="app__panel app__panel--track" :progress="progress" />
      <ProgramPanel class="app__panel app__panel--program" />
      <ResultsPanel class="app__panel app__panel--results" />
    </main>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: 100vh;
  padding: 0.75rem;
  box-sizing: border-box;
}

.app__main {
  display: grid;
  grid-template-columns: 260px 1fr 240px 240px;
  gap: 0.75rem;
  flex: 1;
  min-height: 0;
}

.app__panel {
  min-height: 0;
}

@media (max-width: 1100px) {
  .app__main {
    grid-template-columns: 1fr 1fr;
    grid-auto-rows: minmax(220px, auto);
  }

  .app__panel--track {
    grid-column: 1 / -1;
  }
}
</style>
