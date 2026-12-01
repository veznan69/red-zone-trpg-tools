<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUpRight, Map as MapIcon } from 'lucide-vue-next'
import Card from '../components/ui/Card.vue'
import DocumentImporter from '../components/documents/DocumentImporter.vue'
import DocumentList from '../components/documents/DocumentList.vue'
import DocumentReader from '../components/documents/DocumentReader.vue'
import MemberPanel from '../components/session/MemberPanel.vue'
import InitiativeTracker from '../components/tools/InitiativeTracker.vue'
import DVTable from '../components/tools/DVTable.vue'
import DiceRoller from '../components/tools/DiceRoller.vue'
import ToolDock from '../components/app/ToolDock.vue'
import { useDocumentsStore } from '../stores/documents'
import { useSessionStore } from '../stores/session'

const router = useRouter()
const documents = useDocumentsStore()
const session = useSessionStore()
const sideTab = ref<'team' | 'initiative' | 'rules' | 'dice' | 'secrets'>('team')
const enabledTools = computed(() => {
  const ids = new Set<string>()
  documents.documents.forEach((doc) => doc.enabledTools.forEach((tool) => ids.add(tool)))
  return ids
})

onMounted(() => documents.initialize())
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="neon-label text-magenta">GAME MASTER CONSOLE</p>
        <h1 class="mt-1 text-2xl">主持人工作台</h1>
        <p class="mt-1 text-xs text-muted">{{ session.state.title }} · 已启用 {{ enabledTools.size }} 类工具</p>
      </div>
      <button type="button" class="hud-button-magenta" @click="router.push({ name: 'map' })">
        打开地图工作台<ArrowUpRight class="h-4 w-4" />
      </button>
    </div>

    <ToolDock />

    <div class="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)_340px]">
      <div class="space-y-4">
        <Card title="剧本导入" subtitle="拖入文件即可解析">
          <DocumentImporter />
        </Card>
        <Card title="文档库" subtitle="点击切换当前剧本">
          <DocumentList />
        </Card>
      </div>

      <Card title="剧本阅读器" subtitle="检索关键词并快速定位段落">
        <DocumentReader />
      </Card>

      <div class="space-y-4">
        <Card title="指挥面板">
          <div class="no-scrollbar mb-3 flex gap-1 overflow-x-auto">
            <button
              v-for="item in ([
                { id: 'team', label: '队伍' },
                { id: 'initiative', label: '先攻' },
                { id: 'dice', label: '骰子' },
                { id: 'rules', label: '规则' },
                { id: 'secrets', label: '秘密' },
              ] as const)"
              :key="item.id"
              type="button"
              class="shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors"
              :class="sideTab === item.id ? 'bg-magenta/15 text-magenta' : 'text-muted hover:bg-white/5'"
              @click="sideTab = item.id"
            >
              {{ item.label }}
            </button>
          </div>
          <MemberPanel v-if="sideTab === 'team'" />
          <InitiativeTracker v-else-if="sideTab === 'initiative'" />
          <DiceRoller v-else-if="sideTab === 'dice'" />
          <DVTable v-else-if="sideTab === 'rules'" />
          <textarea
            v-else
            class="hud-input min-h-56 resize-y"
            :value="session.state.secrets"
            placeholder="仅主持人可见的秘密线索"
            @input="session.setSecrets(($event.target as HTMLTextAreaElement).value)"
          />
        </Card>

        <button
          type="button"
          class="glass-panel flex w-full items-center gap-3 p-4 text-left transition-all hover:border-magenta/40"
          @click="router.push({ name: 'map' })"
        >
          <MapIcon class="h-5 w-5 text-magenta" />
          <span class="flex-1">
            <span class="block text-sm text-white">战术地图</span>
            <span class="block text-[11px] text-muted">方格 / 图片模式 · 棋子与迷雾</span>
          </span>
          <ArrowUpRight class="h-4 w-4 text-muted" />
        </button>
      </div>
    </div>
  </div>
</template>
