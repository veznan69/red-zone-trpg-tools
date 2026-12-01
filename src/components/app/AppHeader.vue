<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Download, Shield, UserRound } from 'lucide-vue-next'
import { useSessionStore } from '../../stores/session'
import ConnectionBadge from '../lan/ConnectionBadge.vue'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const isGM = computed(() => session.state.role === 'gm')

const links = computed(() => [
  { name: 'gm', label: '主持人', show: isGM.value },
  { name: 'player', label: '玩家', show: true },
  { name: 'map', label: '地图', show: true },
  { name: 'room', label: '房间', show: true },
  { name: 'codex', label: '图鉴', show: true },
  { name: 'settings', label: '规则 / 同步', show: true },
].filter((item) => item.show))

function toggleRole() {
  session.setRole(isGM.value ? 'player' : 'gm')
  router.push({ name: session.state.role })
}
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-void/85 backdrop-blur-xl">
    <div class="mx-auto flex h-16 w-full max-w-[1600px] items-center gap-3 px-3 sm:px-5 lg:px-8">
      <button type="button" class="flex shrink-0 items-center gap-2.5" @click="router.push({ name: 'home' })">
        <span class="grid h-8 w-8 place-items-center rounded-lg border border-cyan/40 bg-cyan/10 font-mono text-sm font-bold text-cyan shadow-neon">R</span>
        <span class="hidden text-left sm:block">
          <span class="block font-mono text-sm font-bold tracking-[0.14em] text-white">RED ZONE</span>
          <span class="block font-mono text-[9px] tracking-[0.3em] text-muted">TABLE TERMINAL</span>
        </span>
      </button>

      <div class="mx-auto hidden items-center gap-1 md:flex">
        <button
          v-for="link in links"
          :key="link.name"
          type="button"
          class="rounded-lg px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors"
          :class="route.name === link.name ? 'bg-cyan/10 text-cyan' : 'text-muted hover:bg-white/5 hover:text-mist'"
          @click="router.push({ name: link.name })"
        >
          {{ link.label }}
        </button>
      </div>

      <div class="ml-auto flex items-center gap-2">
        <ConnectionBadge />
        <span class="hud-chip hidden sm:inline-flex" :class="isGM ? 'text-magenta' : 'text-cyan'">
          <Shield v-if="isGM" class="h-3 w-3" />
          <UserRound v-else class="h-3 w-3" />
          {{ isGM ? '主持人' : '玩家' }}
        </span>
        <button type="button" class="hud-button !px-2.5 !py-1.5" @click="toggleRole">
          <span class="hidden sm:inline">切换身份</span>
          <span class="sm:hidden">{{ isGM ? '玩家' : 'GM' }}</span>
        </button>
        <button type="button" class="hud-button-magenta !px-2.5 !py-1.5" title="同步文件" @click="router.push({ name: 'settings' })">
          <Download class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </header>
</template>
