<script setup lang="ts">
import { useMapStore } from '../../stores/map'

const map = useMapStore()
</script>

<template>
  <div v-if="map.state.mode === 'grid'" class="grid grid-cols-3 gap-2">
    <label class="block">
      <span class="neon-label">格边长</span>
      <input :value="map.state.grid.cellSize" type="number" min="24" max="80" class="hud-input" @change="map.setGrid({ cellSize: Number(($event.target as HTMLInputElement).value) })" />
    </label>
    <label class="block">
      <span class="neon-label">列数</span>
      <input :value="map.state.grid.cols" type="number" min="8" max="40" class="hud-input" @change="map.setGrid({ cols: Number(($event.target as HTMLInputElement).value) })" />
    </label>
    <label class="block">
      <span class="neon-label">行数</span>
      <input :value="map.state.grid.rows" type="number" min="8" max="40" class="hud-input" @change="map.setGrid({ rows: Number(($event.target as HTMLInputElement).value) })" />
    </label>
  </div>
</template>
