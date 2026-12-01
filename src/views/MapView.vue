<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ShieldCheck } from 'lucide-vue-next'
import MapWorkspace from '../components/map/MapWorkspace.vue'
import LayerPanel from '../components/map/LayerPanel.vue'
import GridMap from '../components/map/GridMap.vue'
import ImageMap from '../components/map/ImageMap.vue'
import Card from '../components/ui/Card.vue'
import { useSessionStore } from '../stores/session'

const router = useRouter()
const session = useSessionStore()
const readonly = computed(() => session.state.role === 'player')
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="neon-label" :class="readonly ? '' : 'text-magenta'">TACTICAL MAP / 战术地图</p>
        <h1 class="mt-1 text-2xl">{{ readonly ? '只读地图视图' : '地图工作台' }}</h1>
        <p class="mt-1 text-xs text-muted">每格按 2 米计算 · 滚轮缩放 · 拖动画布平移</p>
      </div>
      <span class="hud-chip" :class="readonly ? 'text-amber' : 'text-mint'">
        <ShieldCheck class="h-3 w-3" />{{ readonly ? '玩家视图：隐藏秘密图元' : '主持人视图：可编辑' }}
      </span>
    </div>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
      <div class="space-y-4">
        <MapWorkspace :readonly="readonly" />
        <Card title="地图参数" subtitle="方格尺寸或场景图片">
          <div class="space-y-3">
            <GridMap />
            <ImageMap />
          </div>
        </Card>
      </div>
      <LayerPanel :readonly="readonly" />
    </div>

    <button v-if="readonly" type="button" class="hud-button" @click="session.setRole('gm'); router.push({ name: 'gm' })">
      切换到主持人视图以编辑地图
    </button>
  </div>
</template>
