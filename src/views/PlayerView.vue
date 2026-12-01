<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUpRight, Map as MapIcon } from 'lucide-vue-next'
import Card from '../components/ui/Card.vue'
import CyberpunkCharacterSheet from '../components/tools/CyberpunkCharacterSheet.vue'
import CheckResolver from '../components/tools/CheckResolver.vue'
import DiceRoller from '../components/tools/DiceRoller.vue'
import DVTable from '../components/tools/DVTable.vue'
import ToolDock from '../components/app/ToolDock.vue'
import { useSessionStore } from '../stores/session'

const router = useRouter()
const session = useSessionStore()
const tab = ref<'sheet' | 'check' | 'dice' | 'rules'>('sheet')
const character = computed(() => session.activeCharacter())
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="neon-label">PLAYER CONSOLE</p>
        <h1 class="mt-1 text-2xl">玩家工作台</h1>
        <p class="mt-1 text-xs text-muted">{{ character?.name || '尚未选择角色' }} · {{ character?.role || '独行客' }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <span class="hud-chip" :class="(character?.hp ?? 0) > 10 ? 'text-mint' : 'text-danger'">HP {{ character?.hp ?? 0 }}/{{ character?.maxHp ?? 0 }}</span>
        <span class="hud-chip text-volt">人性 {{ character?.humanity ?? 0 }}/{{ character?.maxHumanity ?? 0 }}</span>
        <span class="hud-chip">幸运 {{ character?.luck ?? 0 }}</span>
      </div>
    </div>

    <ToolDock />

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div class="space-y-4">
        <Card :title="tab === 'sheet' ? '角色卡' : tab === 'check' ? '技能检定' : tab === 'dice' ? '骰子' : '规则速查'">
          <div class="no-scrollbar mb-4 flex gap-1 overflow-x-auto">
            <button
              v-for="item in ([
                { id: 'sheet', label: '角色卡' },
                { id: 'check', label: '检定' },
                { id: 'dice', label: '骰子' },
                { id: 'rules', label: '规则' },
              ] as const)"
              :key="item.id"
              type="button"
              class="shrink-0 rounded-lg px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors"
              :class="tab === item.id ? 'bg-cyan/15 text-cyan' : 'text-muted hover:bg-white/5'"
              @click="tab = item.id"
            >
              {{ item.label }}
            </button>
          </div>
          <CyberpunkCharacterSheet v-if="tab === 'sheet'" />
          <CheckResolver v-else-if="tab === 'check'" />
          <DiceRoller v-else-if="tab === 'dice'" />
          <DVTable v-else />
        </Card>
      </div>

      <div class="space-y-4">
        <button type="button" class="glass-panel flex w-full items-center gap-3 p-4 text-left transition-all hover:border-cyan/40" @click="router.push({ name: 'map' })">
          <MapIcon class="h-5 w-5 text-cyan" />
          <span class="flex-1">
            <span class="block text-sm text-white">只读战术地图</span>
            <span class="block text-[11px] text-muted">查看公开棋子、线索与迷雾边界</span>
          </span>
          <ArrowUpRight class="h-4 w-4 text-muted" />
        </button>

        <Card title="跑团笔记" subtitle="保存在本机浏览器">
          <textarea
            class="hud-input min-h-48 resize-y"
            :value="session.state.notes"
            placeholder="记录线索、人物关系与待办事项"
            @input="session.setNotes(($event.target as HTMLTextAreaElement).value)"
          />
        </Card>

        <Card title="当前先攻顺序" subtitle="由主持人导入会话文件后同步">
          <div v-if="session.initiative.length" class="space-y-1.5">
            <div v-for="(entry, index) in session.initiative" :key="entry.id" class="flex items-center justify-between rounded-lg border border-white/5 bg-void/40 px-3 py-2 text-xs">
              <span class="text-muted">{{ index + 1 }}. {{ entry.name }}</span>
              <span class="font-mono font-bold text-cyan">{{ entry.total }}</span>
            </div>
          </div>
          <p v-else class="text-[11px] text-muted">暂无先攻记录，可在主持人工作台投掷。</p>
        </Card>
      </div>
    </div>
  </div>
</template>
