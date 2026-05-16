<script setup lang="ts">
import { computed } from 'vue'
import type { Horse } from '@/types'
import HorseIcon from './HorseIcon.vue'

const props = defineProps<{
  lane: number
  horse: Horse
  progress: number
}>()

const horseStyle = computed(() => ({
  left: `calc(${(props.progress * 100).toFixed(2)}% - 2.4rem)`,
  color: props.horse.color,
}))
</script>

<template>
  <div class="lane" :data-lane="lane" :data-test="`lane-${lane}`">
    <span class="lane__number">{{ lane }}</span>
    <div class="lane__track">
      <div
        class="lane__horse"
        :style="horseStyle"
        :data-horse-id="horse.id"
        :data-test="`horse-${horse.id}`"
        :title="`${horse.name} (cond ${horse.condition})`"
      >
        <HorseIcon />
      </div>
    </div>
  </div>
</template>

<style scoped>
.lane {
  display: flex;
  align-items: center;
  border-bottom: 1px dashed var(--color-border-strong);
  min-height: 44px;
}

.lane:last-child {
  border-bottom: none;
}

.lane__number {
  width: 2rem;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.lane__track {
  position: relative;
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.lane__horse {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: left;
  filter: drop-shadow(0 1px 1px rgb(0 0 0 / 25%));
}
</style>
