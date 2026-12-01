<script setup lang="ts">
import { CloudFog } from 'lucide-vue-next'
import { useMapStore } from '../../stores/map'

const map = useMapStore()
</script>

<template>
  <div class="space-y-2">
    <p class="text-[11px] leading-5 text-muted">迷雾格仅对主持人可见。玩家视图会隐藏未公开棋子、标记与迷雾区域。</p>
    <div class="flex items-center justify-between rounded-lg border border-white/5 bg-void/40 px-3 py-2">
      <span class="font-mono text-[10px] text-mist">已遮蔽 {{ map.state.fog.length }} 格</span>
      <button type="button" class="text-[10px] text-cyan hover:text-white" @click="map.clearFog">清除全部</button>
    </div>
    <div class="flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-[10px] text-muted">
      <CloudFog class="h-3.5 w-3.5 text-violet" />选择“迷雾”工具点击格子切换遮蔽。
    </div>
  </div>
</template>
