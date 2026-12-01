<script setup lang="ts">
import { ref } from 'vue'
import { Dices, RotateCcw } from 'lucide-vue-next'
import { rollDice } from '../../lib/dice'
import { useDiceStore } from '../../stores/dice'
import { useLanStore } from '../../stores/lan'

const sides = ref(10)
const count = ref(1)
const modifier = ref(0)
const dice = useDiceStore()
const lan = useLanStore()

function roll() {
  const values = rollDice(Math.max(1, Math.min(20, count.value)), sides.value, modifier.value)
  const sum = values.reduce((total, value) => total + value, 0)
  const label = `${count.value}d${sides.value}${modifier.value ? (modifier.value > 0 ? '+' : '') + modifier.value : ''}`
  dice.push({ label, values, sum, source: 'dice' })
  if (lan.mode === 'client') lan.sendOp('dice.push', { label, values, sum, source: 'dice' })
}

function clear() {
  dice.clear()
  if (lan.mode === 'client') lan.sendOp('dice.clear', {})
}
</script>

<template>
  <div class="space-y-3">
    <div class="grid grid-cols-3 gap-2">
      <label class="block">
        <span class="neon-label">面数</span>
        <select v-model.number="sides" class="hud-input">
          <option :value="6">D6</option>
          <option :value="10">D10</option>
          <option :value="20">D20</option>
        </select>
      </label>
      <label class="block">
        <span class="neon-label">数量</span>
        <input v-model.number="count" type="number" min="1" max="20" class="hud-input" />
      </label>
      <label class="block">
        <span class="neon-label">修正</span>
        <input v-model.number="modifier" type="number" class="hud-input" />
      </label>
    </div>

    <button type="button" class="hud-button w-full" @click="roll">
      <Dices class="h-4 w-4" />投掷骰子
    </button>

    <div v-if="dice.events.length" class="space-y-1.5">
      <div v-for="item in dice.events" :key="item.id" class="flex items-center justify-between rounded-lg border border-white/5 bg-void/50 px-3 py-2">
        <span class="font-mono text-[10px] text-muted">{{ item.label }}</span>
        <span class="font-mono text-sm text-white">{{ item.values.join(' · ') }}</span>
        <span class="font-mono text-sm font-bold text-cyan">{{ item.sum }}</span>
      </div>
      <button type="button" class="flex items-center gap-1 text-[10px] text-muted hover:text-mist" @click="clear">
        <RotateCcw class="h-3 w-3" />清空记录
      </button>
    </div>
  </div>
</template>
