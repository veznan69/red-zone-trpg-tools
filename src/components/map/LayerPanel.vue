<script setup lang="ts">
import { ref } from 'vue'
import TokenLayer from './TokenLayer.vue'
import MarkerLayer from './MarkerLayer.vue'
import FogLayer from './FogLayer.vue'
import MeasureOverlay from './MeasureOverlay.vue'
import { useMapStore } from '../../stores/map'

defineProps<{ readonly?: boolean }>()
const map = useMapStore()
const tab = ref<'tokens' | 'markers' | 'fog' | 'measure'>('tokens')

const tabs = [
  { id: 'tokens', label: '棋子' },
  { id: 'markers', label: '标记' },
  { id: 'fog', label: '迷雾' },
  { id: 'measure', label: '测距' },
] as const
</script>

<template>
  <div class="glass-panel p-4">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <p class="neon-label">图层检查器</p>
        <p class="mt-1 text-[11px] text-muted">{{ map.state.tokens.length }} 棋子 · {{ map.state.markers.length }} 标记 · {{ map.state.lines.length }} 连线</p>
      </div>
      <span class="hud-chip" :class="readonly ? 'text-amber' : 'text-mint'">{{ readonly ? '只读' : '可编辑' }}</span>
    </div>

    <div class="no-scrollbar mb-4 flex gap-1 overflow-x-auto">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        class="shrink-0 rounded-lg px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors"
        :class="tab === item.id ? 'bg-cyan/15 text-cyan' : 'text-muted hover:bg-white/5'"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
    </div>

    <TokenLayer v-if="tab === 'tokens'" />
    <MarkerLayer v-else-if="tab === 'markers'" />
    <FogLayer v-else-if="tab === 'fog'" />
    <MeasureOverlay v-else />
  </div>
</template>
