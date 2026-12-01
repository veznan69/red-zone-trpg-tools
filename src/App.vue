<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BookOpen, Home, Map, Radio, Settings, Swords, UserRound } from 'lucide-vue-next'
import AppHeader from './components/app/AppHeader.vue'
import { useSessionStore } from './stores/session'
import { useLanStore } from './stores/lan'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const lan = useLanStore()

onMounted(() => lan.initialize())

const navItems = computed(() => [
  { name: 'home', label: '终端', icon: Home },
  { name: 'gm', label: '主持', icon: Swords },
  { name: 'player', label: '玩家', icon: UserRound },
  { name: 'map', label: '地图', icon: Map },
  { name: 'room', label: '房间', icon: Radio },
  { name: 'codex', label: '图鉴', icon: BookOpen },
  { name: 'settings', label: '设置', icon: Settings },
])

const currentRole = computed(() => (session.state.role === 'gm' ? 'GM' : '玩家'))
</script>

<template>
  <div class="min-h-screen">
    <AppHeader />

    <main class="mx-auto w-full max-w-[1600px] px-3 pb-28 pt-20 sm:px-5 md:pb-12 lg:px-8">
      <RouterView v-slot="{ Component }">
        <Transition name="view" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <nav
      class="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-panel/95 backdrop-blur-xl md:hidden"
      aria-label="主导航"
    >
      <div class="grid grid-cols-7">
        <button
          v-for="item in navItems"
          :key="item.name"
          type="button"
          class="flex flex-col items-center gap-1 py-2.5 text-[10px] uppercase tracking-widest transition-colors"
          :class="route.name === item.name ? 'text-cyan' : 'text-muted hover:text-mist'"
          @click="router.push({ name: item.name })"
        >
          <component :is="item.icon" class="h-5 w-5" />
          <span>{{ item.label }}</span>
        </button>
      </div>
    </nav>

    <div class="pointer-events-none fixed inset-0 z-50 overflow-hidden opacity-30">
      <div class="absolute inset-x-0 h-24 animate-scan bg-gradient-to-b from-transparent via-cyan/10 to-transparent" />
    </div>

    <span class="sr-only">当前身份：{{ currentRole }}</span>
  </div>
</template>

<style scoped>
.view-enter-active,
.view-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.view-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.view-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
