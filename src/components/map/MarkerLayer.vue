<script setup lang="ts">
import { Eye, EyeOff, Trash2 } from 'lucide-vue-next'
import { useMapStore } from '../../stores/map'
import { useLanStore } from '../../stores/lan'
import type { MapMarker } from '../../types/map'

const map = useMapStore()
const lan = useLanStore()

function patch(marker: MapMarker, change: Partial<MapMarker>) {
  map.updateMarker(marker.id, change)
  if (lan.mode === 'client') lan.sendOp('map.updateMarker', { id: marker.id, ...change })
}

function remove(marker: MapMarker) {
  map.removeMarker(marker.id)
  if (lan.mode === 'client') lan.sendOp('map.removeMarker', { id: marker.id })
}

const kinds: Array<{ value: MapMarker['kind']; label: string }> = [
  { value: 'note', label: '备注' },
  { value: 'clue', label: '线索' },
  { value: 'danger', label: '危险' },
  { value: 'cover-half', label: '半掩体' },
  { value: 'cover-full', label: '全掩体' },
]
</script>

<template>
  <div class="space-y-2">
    <div v-for="marker in map.state.markers" :key="marker.id" class="rounded-lg border border-white/5 bg-void/40 p-2.5">
      <div class="flex items-center gap-2">
        <input
          :value="marker.label"
          class="min-w-0 flex-1 bg-transparent text-xs text-white outline-none"
          @change="patch(marker, { label: ($event.target as HTMLInputElement).value })"
        />
        <button type="button" class="text-muted hover:text-cyan" @click="patch(marker, { visibleToPlayers: !marker.visibleToPlayers })">
          <Eye v-if="marker.visibleToPlayers" class="h-3.5 w-3.5" />
          <EyeOff v-else class="h-3.5 w-3.5" />
        </button>
        <button type="button" class="text-muted hover:text-danger" @click="remove(marker)"><Trash2 class="h-3.5 w-3.5" /></button>
      </div>
      <select
        :value="marker.kind"
        class="hud-input mt-2 !py-1 !text-[10px]"
        @change="patch(marker, { kind: ($event.target as HTMLSelectElement).value as MapMarker['kind'] })"
      >
        <option v-for="kind in kinds" :key="kind.value" :value="kind.value">{{ kind.label }}</option>
      </select>
    </div>
    <p v-if="!map.state.markers.length" class="text-[11px] text-muted">还没有标记，选择“标记”工具后点击地图放置。</p>
  </div>
</template>
