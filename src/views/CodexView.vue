<script setup lang="ts">
import { ref } from 'vue'
import { BookOpen, Compass, Save, Shield, Swords, Trash2, UserRound } from 'lucide-vue-next'
import Card from '../components/ui/Card.vue'
import { CODEX_ARMOR, CODEX_ENEMIES, CODEX_WEAPONS, ROLE_PRESETS } from '../data/cyberpunkCodex'
import { useMapStore } from '../stores/map'
import { useSessionStore } from '../stores/session'
import Button from '../components/ui/Button.vue'

const map = useMapStore()
const session = useSessionStore()
const tab = ref<'roles' | 'weapons' | 'armor' | 'enemies' | 'maps'>('roles')
const mapTitle = ref(map.state.title || '')

const tabs = [
  { id: 'roles', label: '身份', icon: UserRound },
  { id: 'weapons', label: '武器', icon: Swords },
  { id: 'armor', label: '护甲', icon: Shield },
  { id: 'enemies', label: '敌人', icon: Compass },
  { id: 'maps', label: '地图', icon: BookOpen },
] as const

function applyPreset(roleName: string) {
  const id = session.state.activeCharacterId
  if (!id) return
  const preset = ROLE_PRESETS.find((role) => role.name === roleName)
  if (!preset) return
  session.updateCharacter(id, {
    role: preset.name,
    attributes: { ...preset.attributes },
    skills: { ...preset.skills },
    weapons: preset.weapons,
    armor: preset.armor,
    handle: preset.ability,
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
      <p class="mt-1 text-xs text-muted">身份模板、武器护甲、常见敌人与非任务地图，全部来自《赛博朋克红》预览版规则。</p>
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
      <Card v-for="role in ROLE_PRESETS" :key="role.key" :title="role.name" :subtitle="`身份能力：${role.ability}`">
        <p class="text-xs leading-6 text-muted">{{ role.description }}</p>
        <div class="mt-3 grid grid-cols-5 gap-1.5">
          <div v-for="(value, key) in role.attributes" :key="key" class="rounded-lg border border-white/10 bg-void/40 p-2 text-center">
            <p class="font-mono text-[9px] text-muted">{{ key.toUpperCase() }}</p>
            <p class="font-mono text-sm text-white">{{ value }}</p>
          </div>
        </div>
        <div class="mt-3 space-y-1 text-[11px] text-mist">
          <p><span class="text-cyan">武器：</span>{{ role.weapons }}</p>
          <p><span class="text-cyan">护甲：</span>{{ role.armor }}</p>
          <p><span class="text-cyan">初始资金：</span>{{ role.startingEb }}eb</p>
        </div>
        <Button class="mt-4 w-full" :disabled="!session.state.activeCharacterId" @click="applyPreset(role.name)">应用到当前角色</Button>
      </Card>
    </section>

    <section v-else-if="tab === 'weapons'" class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="weapon in CODEX_WEAPONS" :key="weapon.name" class="stat-card">
        <div class="flex items-center justify-between">
          <p class="text-sm text-white">{{ weapon.name }}</p>
          <span class="hud-chip">{{ weapon.price }}</span>
        </div>
        <div class="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[10px] text-muted">
          <span>技能：{{ weapon.skill }}</span>
          <span>伤害：{{ weapon.damage }}</span>
          <span>弹匣：{{ weapon.magazine }}</span>
          <span>ROF：{{ weapon.rof }}</span>
          <span>手数：{{ weapon.hands }}</span>
          <span>可藏匿：{{ weapon.concealable ? '是' : '否' }}</span>
        </div>
        <p v-if="weapon.notes" class="mt-2 text-[11px] text-mist">{{ weapon.notes }}</p>
      </div>
    </section>

    <section v-else-if="tab === 'armor'" class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="armor in CODEX_ARMOR" :key="armor.name" class="stat-card">
        <div class="flex items-center justify-between">
          <p class="text-sm text-white">{{ armor.name }}</p>
          <span class="hud-chip">{{ armor.price }}</span>
        </div>
        <p class="mt-2 text-[11px] leading-5 text-muted">{{ armor.description }}</p>
        <div class="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[10px] text-muted">
          <span>SP：{{ armor.sp }}</span>
          <span>惩罚：{{ armor.penalty }}</span>
        </div>
      </div>
    </section>

    <section v-else-if="tab === 'enemies'" class="grid gap-3 md:grid-cols-2">
      <div v-for="enemy in CODEX_ENEMIES" :key="enemy.name" class="stat-card">
        <div class="flex items-center justify-between">
          <p class="text-sm text-white">{{ enemy.name }}</p>
          <span class="hud-chip text-danger">HP {{ enemy.hp }}</span>
        </div>
        <div class="mt-2 space-y-1 text-[11px] text-mist">
          <p><span class="text-magenta">护甲：</span>{{ enemy.armor }}</p>
          <p><span class="text-magenta">武器：</span>{{ enemy.weapons }}</p>
          <p><span class="text-magenta">技能：</span>{{ enemy.skills }}</p>
        </div>
        <p class="mt-2 text-[11px] text-muted">{{ enemy.note }}</p>
      </div>
      <p class="md:col-span-2 rounded-xl border border-dashed border-white/10 p-4 text-center text-[11px] text-muted">
        预览版规则书未提供完整敌人数值表，这里提供的是按规则推导的通用模板，可作为临时对手使用。
      </p>
    </section>

    <section v-else class="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <Card title="地图库" subtitle="保存当前地图或切换其他地图">
        <div class="space-y-3">
          <input v-model="mapTitle" class="hud-input" placeholder="地图名称" />
          <div class="flex gap-2">
            <Button class="flex-1" @click="saveMap"><Save class="h-3.5 w-3.5" />保存当前地图</Button>
            <Button variant="ghost" @click="map.selectFromLibrary(mapTitle)">载入</Button>
          </div>
          <div class="space-y-1.5">
            <div v-for="entry in map.library" :key="entry.title" class="flex items-center justify-between rounded-lg border border-white/10 bg-void/40 px-3 py-2">
              <button type="button" class="text-left text-xs text-white" @click="map.selectFromLibrary(entry.title); mapTitle = entry.title">
                {{ entry.title }}
              </button>
              <button type="button" class="text-muted hover:text-danger" @click="map.removeFromLibrary(entry.title)">
                <Trash2 class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p v-if="!map.library.length" class="text-[11px] text-muted">还没有保存过地图。</p>
        </div>
      </Card>
      <Card title="地图说明" subtitle="用于非任务场景">
        <p class="text-xs leading-6 text-muted">
          当前地图只是工作台中的活动地图；保存到图鉴后，可以随时在任务地图与非任务地图之间切换。
          地图库保存在本机浏览器中，可通过会话 JSON 导出分享给同桌玩家。
        </p>
      </Card>
    </section>
  </div>
</template>
