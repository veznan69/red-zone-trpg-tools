<script setup lang="ts">
import { Eye, EyeOff, Trash2 } from 'lucide-vue-next'
import { useMapStore } from '../../stores/map'

const map = useMapStore()
</script>

<template>
  <div class="space-y-2">
    <div v-for="token in map.state.tokens" :key="token.id" class="rounded-lg border border-white/5 bg-void/40 p-2.5">
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ background: token.color }" />
        <input
          :value="token.label"
          class="min-w-0 flex-1 bg-transparent text-xs text-white outline-none"
          @change="map.updateToken(token.id, { label: ($event.target as HTMLInputElement).value })"
        />
        <button type="button" class="text-muted hover:text-cyan" @click="map.updateToken(token.id, { visibleToPlayers: !token.visibleToPlayers })">
          <Eye v-if="token.visibleToPlayers" class="h-3.5 w-3.5" />
          <EyeOff v-else class="h-3.5 w-3.5" />
        </button>
        <button type="button" class="text-muted hover:text-danger" @click="map.removeToken(token.id)"><Trash2 class="h-3.5 w-3.5" /></button>
      </div>
      <div class="mt-2 flex items-center gap-2">
        <input
          :value="token.hp"
          type="number"
          class="hud-input !py-1 !text-[11px]"
          @change="map.updateToken(token.id, { hp: Number(($event.target as HTMLInputElement).value) })"
        />
        <span class="font-mono text-[10px] text-muted">/ {{ token.maxHp }} HP</span>
        <select
          :value="token.kind"
          class="hud-input !w-auto !py-1 !text-[10px]"
          @change="map.updateToken(token.id, { kind: ($event.target as HTMLSelectElement).value as typeof token.kind })"
        >
          <option value="player">玩家</option>
          <option value="npc">NPC</option>
          <option value="enemy">敌人</option>
        </select>
      </div>
    </div>
    <p v-if="!map.state.tokens.length" class="text-[11px] text-muted">还没有棋子，选择“棋子”工具后点击地图放置。</p>
  </div>
</template>
