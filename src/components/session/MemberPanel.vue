<script setup lang="ts">
import { ref } from 'vue'
import { UserPlus } from 'lucide-vue-next'
import { useSessionStore } from '../../stores/session'
import { useLanStore } from '../../stores/lan'
import type { MemberStatus } from '../../types/session'

const session = useSessionStore()
const lan = useLanStore()
const newName = ref('')

const statusLabel: Record<MemberStatus, string> = {
  active: '在场',
  away: '暂离',
  left: '已退出',
  archived: '已归档',
}

const statusColor: Record<MemberStatus, string> = {
  active: 'border-mint/40 bg-mint/10 text-mint',
  away: 'border-amber/40 bg-amber/10 text-amber',
  left: 'border-danger/40 bg-danger/10 text-danger',
  archived: 'border-white/15 bg-white/5 text-muted',
}

function addMember() {
  if (!newName.value.trim()) return
  session.addMember(newName.value.trim())
  if (lan.mode === 'client') lan.sendOp('session.addMember', { name: newName.value.trim() })
  newName.value = ''
}

function setStatus(id: string, status: MemberStatus) {
  session.setMemberStatus(id, status)
  if (lan.mode === 'client') lan.sendOp('session.setMemberStatus', { id, status })
}

function transfer(id: string, characterId: string) {
  session.transferCharacter(id, characterId)
  if (lan.mode === 'client') lan.sendOp('session.transferCharacter', { memberId: id, characterId })
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex gap-2">
      <input v-model="newName" class="hud-input" placeholder="新成员名称" @keyup.enter="addMember" />
      <button type="button" class="hud-button !px-2.5" @click="addMember"><UserPlus class="h-3.5 w-3.5" /></button>
    </div>

    <div class="space-y-2">
      <div v-for="member in session.state.members" :key="member.id" class="rounded-xl border border-white/5 bg-void/40 p-3">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="truncate text-sm text-white">{{ member.name }}</p>
            <p class="font-mono text-[10px] text-muted">{{ member.isGM ? '主持人' : '玩家' }} · 加入于 {{ new Date(member.joinedAt).toLocaleDateString('zh-CN') }}</p>
          </div>
          <span class="rounded-full border px-2 py-0.5 font-mono text-[9px]" :class="statusColor[member.status]">{{ statusLabel[member.status] }}</span>
        </div>

        <div v-if="!member.isGM" class="mt-3 flex flex-wrap gap-1.5">
          <button
            v-for="status in (['active', 'away', 'left', 'archived'] as MemberStatus[])"
            :key="status"
            type="button"
            class="rounded-lg border border-white/10 px-2 py-1 font-mono text-[9px] text-muted transition-colors hover:border-cyan/40 hover:text-cyan"
            @click="setStatus(member.id, status)"
          >
            {{ statusLabel[status] }}
          </button>
          <select
            class="rounded-lg border border-white/10 bg-void px-2 py-1 font-mono text-[9px] text-mist"
            :value="member.characterId || ''"
            @change="transfer(member.id, ($event.target as HTMLSelectElement).value)"
          >
            <option value="">移交角色…</option>
            <option v-for="char in Object.values(session.state.characters)" :key="char.id" :value="char.id">{{ char.name }}</option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>
