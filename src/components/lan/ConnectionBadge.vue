<script setup lang="ts">
import { computed } from 'vue'
import { CircleDot, Radio, WifiOff } from 'lucide-vue-next'
import { useLanStore } from '../../stores/lan'

const lan = useLanStore()
const label = computed(() => {
  if (lan.mode === 'host') return `主机 · ${lan.status === 'connected' ? '在线' : lan.status}`
  if (lan.mode === 'client') return `房间 · ${lan.status === 'connected' ? '已连接' : lan.status}`
  return '离线单机'
})
const color = computed(() => {
  if (lan.status === 'error') return 'text-danger'
  if (lan.mode === 'host') return 'text-magenta'
  if (lan.mode === 'client') return 'text-cyan'
  return 'text-muted'
})
</script>

<template>
  <span class="hud-chip" :class="color">
    <Radio v-if="lan.mode === 'host'" class="h-3 w-3" />
    <CircleDot v-else-if="lan.mode === 'client'" class="h-3 w-3" />
    <WifiOff v-else class="h-3 w-3" />
    {{ label }}
  </span>
</template>
