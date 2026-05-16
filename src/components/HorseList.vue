<script setup lang="ts">
import { useHorsesStore } from '@/stores/horses'

const horsesStore = useHorsesStore()
</script>

<template>
  <section class="panel horse-list">
    <header class="panel__header">Horse List (1-{{ horsesStore.horses.length }})</header>

    <div class="panel__body">
      <table v-if="horsesStore.horses.length > 0" class="horse-list__table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Condition</th>
            <th scope="col">Color</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="horse in horsesStore.horses"
            :key="horse.id"
            data-test="horse-row"
          >
            <td>{{ horse.name }}</td>
            <td>{{ horse.condition }}</td>
            <td>
              <span
                class="horse-list__swatch"
                :style="{ backgroundColor: horse.color }"
                :aria-label="`color ${horse.color}`"
              />
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="panel__empty">No horses yet — click GENERATE PROGRAM.</p>
    </div>
  </section>
</template>

<style scoped>
.horse-list {
  min-height: 0;
}

.horse-list__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.horse-list__table thead th {
  position: sticky;
  top: 0;
  background: var(--color-surface);
  text-align: left;
  font-weight: 600;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  z-index: 1;
}

.horse-list__table tbody td {
  padding: 0.4rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

.horse-list__table tbody tr:nth-child(even) {
  background: var(--color-surface-alt);
}

.horse-list__swatch {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border-radius: 3px;
  border: 1px solid rgb(0 0 0 / 10%);
  vertical-align: middle;
}
</style>
