<script setup lang="ts">
import { CloudFog, Download, Eraser, Grid2X2, Image, MapPin, Minus, MousePointer2, Plus, Ruler, Sparkles } from 'lucide-vue-next'
import type { MapMode, MapTool } from '../../types/map'

defineProps<{ readonly: boolean; mode: MapMode; tool: MapTool; zoom: number }>()
const emit = defineEmits<{
  'update:tool': [tool: MapTool]
  'update:mode': [mode: MapMode]
  'export-png': []
  'export-json': []
}>()

const tools: Array<{ id: MapTool; label: string; icon: typeof MousePointer2 }> = [
  { id: 'select', label: '选择', icon: MousePointer2 },
  { id: 'token', label: '棋子', icon: Plus },
  { id: 'marker', label: '标记', icon: MapPin },
  { id: 'line', label: '连线', icon: Minus },
  { id: 'measure', label: '测距', icon: Ruler },
  { id: 'fog', label: '迷雾', icon: CloudFog },
  { id: 'erase', label: '擦除', icon: Eraser },
]
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-panel/70 p-2">
    <div class="flex overflow-hidden rounded-lg border border-white/10">
      <button
        v-for="item in tools"
        :key="item.id"
        type="button"
        :disabled="readonly && item.id !== 'select' && item.id !== 'measure'"
        class="flex items-center gap-1 px-2.5 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors disabled:opacity-30"
        :class="tool === item.id ? 'bg-cyan/20 text-cyan' : 'text-muted hover:bg-white/5 hover:text-mist'"
        @click="emit('update:tool', item.id)"
      >
        <component :is="item.icon" class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">{{ item.label }}</span>
      </button>
    </div>

    <div class="ml-auto flex flex-wrap items-center gap-2">
      <div class="flex overflow-hidden rounded-lg border border-white/10">
        <button
          type="button"
          class="flex items-center gap-1 px-2.5 py-2 font-mono text-[10px] uppercase tracking-wider"
          :class="mode === 'grid' ? 'bg-cyan/20 text-cyan' : 'text-muted'"
          @click="emit('update:mode', 'grid')"
        >
          <Grid2X2 class="h-3.5 w-3.5" />方格
        </button>
        <button
          type="button"
          class="flex items-center gap-1 px-2.5 py-2 font-mono text-[10px] uppercase tracking-wider"
          :class="mode === 'image' ? 'bg-magenta/20 text-magenta' : 'text-muted'"
          @click="emit('update:mode', 'image')"
        >
          <Image class="h-3.5 w-3.5" />图片
        </button>
      </div>
      <span class="hud-chip">{{ Math.round(zoom * 100) }}%</span>
      <button type="button" class="hud-button !px-2.5 !py-1.5" @click="emit('export-png')"><Sparkles class="h-3.5 w-3.5" />PNG</button>
      <button type="button" class="hud-button-magenta !px-2.5 !py-1.5" @click="emit('export-json')"><Download class="h-3.5 w-3.5" />JSON</button>
    </div>
  </div>
</template>
