<script setup lang="ts">
import { computed } from 'vue'
import { BookOpen, Dices, Map, Settings, ShieldCheck, Users } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'

const router = useRouter()
const session = useSessionStore()

const tools = computed(() => [
  { id: 'dice', label: '骰子', icon: Dices, route: session.state.role === 'gm' ? 'gm' : 'player' },
  { id: 'sheet', label: '角色卡', icon: Users, route: session.state.role === 'gm' ? 'gm' : 'player' },
  { id: 'map', label: '地图', icon: Map, route: 'map' },
  { id: 'docs', label: '剧本', icon: BookOpen, route: 'gm' },
  { id: 'rules', label: '规则', icon: ShieldCheck, route: 'settings' },
  { id: 'sync', label: '同步', icon: Settings, route: 'settings' },
])
</script>

<template>
  <div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
    <button
      v-for="tool in tools"
      :key="tool.id"
      type="button"
      class="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-mist transition-all hover:border-cyan/40 hover:text-cyan"
      @click="router.push({ name: tool.route })"
    >
      <component :is="tool.icon" class="h-3.5 w-3.5" />{{ tool.label }}
    </button>
  </div>
</template>
