<script setup lang="ts">
import { ref } from 'vue'
import { ChevronRight, Plus, RotateCcw, Trash2 } from 'lucide-vue-next'
import { nanoid } from 'nanoid'
import { rollDie } from '../../lib/dice'
import { useSessionStore } from '../../stores/session'
import { useLanStore } from '../../stores/lan'

const session = useSessionStore()
const lan = useLanStore()
const name = ref('')
const reaction = ref(6)

function add() {
  if (!name.value.trim()) return
  const roll = rollDie(10)
  const entry = {
    id: nanoid(8),
    name: name.value.trim(),
    reaction: reaction.value,
    roll,
    total: reaction.value + roll,
    isPlayer: true,
  }
  session.addInitiative(entry)
  if (lan.mode === 'client') lan.sendOp('session.addInitiative', entry)
  name.value = ''
}

function next() {
  if (!session.initiative.length) return
  const turn = (session.state.initiativeTurn + 1) % session.initiative.length
  session.setInitiativeTurn(turn)
  if (lan.mode === 'client') lan.sendOp('session.setInitiativeTurn', { turn })
}

function remove(id: string) {
  session.removeInitiative(id)
  if (lan.mode === 'client') lan.sendOp('session.removeInitiative', { id })
}

function clear() {
  session.clearInitiative()
  if (lan.mode === 'client') lan.sendOp('session.clearInitiative', {})
}
</script>

<template>
  <div class="space-y-3">
    <div class="grid grid-cols-[1fr_72px_auto] gap-2">
      <input v-model="name" class="hud-input" placeholder="参战者名称" @keyup.enter="add" />
      <input v-model.number="reaction" type="number" class="hud-input" title="反应值" />
      <button type="button" class="hud-button !px-2.5" @click="add"><Plus class="h-3.5 w-3.5" /></button>
    </div>

    <div v-if="session.initiative.length" class="space-y-1.5">
      <div
        v-for="(entry, index) in session.initiative"
        :key="entry.id"
        class="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-all"
        :class="index === session.state.initiativeTurn ? 'border-volt/50 bg-volt/10 text-volt' : 'border-white/5 bg-void/40 text-mist'"
      >
        <span class="font-mono text-[10px] text-muted">{{ index + 1 }}</span>
        <span class="flex-1 truncate">{{ entry.name }}</span>
        <span class="font-mono text-[10px] text-muted">反{{ entry.reaction }} + {{ entry.roll }}</span>
        <span class="font-mono text-sm font-bold">{{ entry.total }}</span>
        <button type="button" class="text-muted hover:text-danger" @click="remove(entry.id)">
          <Trash2 class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <p v-else class="rounded-lg border border-dashed border-white/10 p-4 text-center text-[11px] text-muted">
      输入参战者与反应值，投掷先攻后自动排序。
    </p>

    <div class="flex gap-2">
      <button type="button" class="hud-button flex-1" :disabled="!session.initiative.length" @click="next">
        下一回合<ChevronRight class="h-3.5 w-3.5" />
      </button>
      <button type="button" class="hud-button-magenta !px-3" @click="clear">
        <RotateCcw class="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
</template>
