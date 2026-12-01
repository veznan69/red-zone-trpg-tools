<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { BookOpen, Compass, Database, Save, Shield, Swords, Trash2, UserRound } from 'lucide-vue-next'
import Card from '../components/ui/Card.vue'
import Button from '../components/ui/Button.vue'
import SourceBadge from '../components/codex/SourceBadge.vue'
import CodexDataPanel from '../components/codex/CodexDataPanel.vue'
import { attributesForRow, CODEX_ARMOR, CODEX_ENEMIES, CODEX_WEAPONS, ROLE_PRESETS } from '../data/cyberpunkCodex'
import { ATTRIBUTE_KEYS } from '../data/roleAttributeRows'
import { useCodexStore } from '../stores/codex'
import { useMapStore } from '../stores/map'
import { useSessionStore } from '../stores/session'
import type { RolePreset } from '../types/codex'

const map = useMapStore()
const session = useSessionStore()
const codex = useCodexStore()
const tab = ref<'roles' | 'weapons' | 'armor' | 'enemies' | 'maps' | 'data'>('roles')
const mapTitle = ref(map.state.title || '')
const roleRolls = ref<Record<string, number>>({})

const tabs = [
  { id: 'roles', label: '身份', icon: UserRound },
  { id: 'weapons', label: '武器', icon: Swords },
  { id: 'armor', label: '护甲', icon: Shield },
  { id: 'enemies', label: '敌人', icon: Compass },
  { id: 'maps', label: '地图', icon: BookOpen },
  { id: 'data', label: '自定义', icon: Database },
] as const

const allRoles = computed<RolePreset[]>(() => [...ROLE_PRESETS, ...codex.customRoles])
const allEnemies = computed(() => [...CODEX_ENEMIES, ...codex.customEnemies])

onMounted(() => codex.initialize())

function roleAttributes(role: RolePreset) {
  const roll = roleRolls.value[role.key] || 1
  return attributesForRow(role.key, roll) || role.attributes
}

function applyPreset(role: RolePreset) {
  const id = session.state.activeCharacterId
  if (!id) return
  session.updateCharacter(id, {
    role: role.name,
    attributes: { ...roleAttributes(role) },
    skills: { ...role.skills },
    weapons: role.weapons,
    armor: role.armor,
    handle: role.ability,
  })
}

function saveMap() {
  map.setTitle(mapTitle.value || '未命名地图')
  map.saveToLibrary()
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <p class="neon-label text-cyan">NIGHT MARKET CODEX / 赛博朋克红图鉴</p>
      <h1 class="mt-1 text-2xl">图鉴与模板</h1>
      <p class="mt-1 text-xs text-muted">身份、武器、护甲、敌人均标注来源；“规则书预览版”可逐页核验，“推导”内容不是规则书原文。</p>
    </div>

    <div class="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-panel/70 p-1">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        class="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors"
        :class="tab === item.id ? 'bg-cyan/15 text-cyan' : 'text-muted hover:bg-white/5'"
        @click="tab = item.id"
      >
        <component :is="item.icon" class="h-3.5 w-3.5" />{{ item.label }}
      </button>
    </div>

    <section v-if="tab === 'roles'" class="grid gap-4 lg:grid-cols-2">
      <Card v-for="role in allRoles" :key="role.key" :title="role.name" :subtitle="`身份能力：${role.ability}`">
        <template #actions><SourceBadge :source="role.source" /></template>
        <p class="text-xs leading-6 text-muted">{{ role.description }}</p>
        <div v-if="role.source?.kind === 'rulebook-preview'" class="mt-2 flex items-center gap-2">
          <span class="font-mono text-[10px] text-muted">模板 1d10</span>
          <select v-model.number="roleRolls[role.key]" class="hud-input h-8 w-20">
            <option v-for="n in 10" :key="n" :value="n">{{ n }}</option>
          </select>
          <span class="text-[10px] text-amber">当前展示第 {{ roleRolls[role.key] || 1 }} 组属性</span>
        </div>
        <div class="mt-3 grid grid-cols-5 gap-1.5">
          <div v-for="key in ATTRIBUTE_KEYS" :key="key" class="rounded-lg border border-white/10 bg-void/40 p-2 text-center">
            <p class="font-mono text-[9px] text-muted">{{ key.toUpperCase() }}</p>
            <p class="font-mono text-sm text-white">{{ roleAttributes(role)[key] }}</p>
          </div>
        </div>
        <div class="mt-3 space-y-1 text-[11px] text-mist">
          <p><span class="text-cyan">武器：</span>{{ role.weapons }}</p>
          <p><span class="text-cyan">护甲：</span>{{ role.armor }}</p>
          <p><span class="text-cyan">初始资金：</span>{{ role.startingEb }}eb</p>
        </div>
        <p v-if="role.source" class="mt-2 text-[10px] text-muted">{{ role.source.note }}</p>
        <Button class="mt-4 w-full" :disabled="!session.state.activeCharacterId" @click="applyPreset(role)">应用当前属性组到角色</Button>
      </Card>
    </section>

    <section v-else-if="tab === 'weapons'" class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="weapon in CODEX_WEAPONS" :key="weapon.name" class="stat-card">
        <div class="flex items-center justify-between gap-2">
          <p class="text-sm text-white">{{ weapon.name }}</p>
          <SourceBadge :source="weapon.source" />
        </div>
        <div class="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[10px] text-muted">
          <span>技能：{{ weapon.skill }}</span><span>伤害：{{ weapon.damage }}</span>
          <span>弹匣：{{ weapon.magazine }}</span><span>ROF：{{ weapon.rof }}</span>
          <span>手数：{{ weapon.hands }}</span><span>可藏匿：{{ weapon.concealable ? '是' : '否' }}</span>
        </div>
        <div class="mt-2 flex items-center justify-between gap-2">
          <p class="text-[11px] text-mist">{{ weapon.notes }}</p><span class="hud-chip">{{ weapon.price }}</span>
        </div>
      </div>
    </section>

    <section v-else-if="tab === 'armor'" class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="armor in CODEX_ARMOR" :key="armor.name" class="stat-card">
        <div class="flex items-center justify-between gap-2">
          <p class="text-sm text-white">{{ armor.name }}</p>
          <SourceBadge :source="armor.source" />
        </div>
        <p class="mt-2 text-[11px] leading-5 text-muted">{{ armor.description }}</p>
        <div class="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[10px] text-muted">
          <span>SP：{{ armor.sp }}</span><span>惩罚：{{ armor.penalty }}</span>
        </div>
        <p class="mt-2 text-[10px] text-amber">{{ armor.price }}</p>
      </div>
    </section>

    <section v-else-if="tab === 'enemies'" class="grid gap-3 md:grid-cols-2">
      <div v-for="enemy in allEnemies" :key="enemy.name" class="stat-card">
        <div class="flex items-center justify-between gap-2">
          <p class="text-sm text-white">{{ enemy.name }}</p>
          <div class="flex items-center gap-2"><SourceBadge :source="enemy.source" /><span class="hud-chip text-danger">HP {{ enemy.hp }}</span></div>
        </div>
        <p v-if="enemy.tier" class="mt-1 font-mono text-[10px] text-magenta">{{ enemy.tier }}</p>
        <div class="mt-2 space-y-1 text-[11px] text-mist">
          <p><span class="text-magenta">护甲：</span>{{ enemy.armor }}</p>
          <p><span class="text-magenta">武器：</span>{{ enemy.weapons }}</p>
          <p><span class="text-magenta">技能：</span>{{ enemy.skills }}</p>
        </div>
        <p class="mt-2 text-[11px] text-muted">{{ enemy.note }}</p>
      </div>
    </section>

    <section v-else-if="tab === 'maps'" class="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <Card title="地图库" subtitle="保存当前地图或切换其他地图">
        <div class="space-y-3">
          <input v-model="mapTitle" class="hud-input" placeholder="地图名称" />
          <div class="flex gap-2">
            <Button class="flex-1" @click="saveMap"><Save class="h-3.5 w-3.5" />保存当前地图</Button>
            <Button variant="ghost" @click="map.selectFromLibrary(mapTitle)">载入</Button>
          </div>
          <div class="space-y-1.5">
            <div v-for="entry in map.library" :key="entry.title" class="flex items-center justify-between rounded-lg border border-white/10 bg-void/40 px-3 py-2">
              <button type="button" class="text-left text-xs text-white" @click="map.selectFromLibrary(entry.title); mapTitle = entry.title">{{ entry.title }}</button>
              <button type="button" class="text-muted hover:text-danger" @click="map.removeFromLibrary(entry.title)"><Trash2 class="h-3.5 w-3.5" /></button>
            </div>
          </div>
          <p v-if="!map.library.length" class="text-[11px] text-muted">还没有保存过地图。</p>
        </div>
      </Card>
      <Card title="地图同步说明" subtitle="用于非任务场景">
        <p class="text-xs leading-6 text-muted">
          地图库已纳入房间快照和手动同步 JSON。主持人保存、切换、删除地图后，房间内玩家会收到裁剪后的地图库；隐藏棋子、标记和连线不会发给玩家。
          图片地图只同步引用与结构化图元，原始图片 Blob 仍需各自导入。
        </p>
      </Card>
    </section>

    <section v-else>
      <CodexDataPanel />
    </section>
  </div>
</template>
