<script setup lang="ts">
import { computed, ref } from 'vue'
import { Sparkles } from 'lucide-vue-next'
import { ATTRIBUTES, DV_TABLE, SKILLS } from '../../data/cyberpunk-red'
import { resolveCheck, rollDie } from '../../lib/dice'
import type { CheckResult } from '../../types/rules'
import { useSessionStore } from '../../stores/session'
import { useDiceStore } from '../../stores/dice'
import { useLanStore } from '../../stores/lan'

const session = useSessionStore()
const dice = useDiceStore()
const lan = useLanStore()
const character = computed(() => session.activeCharacter())

const attributeKey = ref('ref')
const skillKey = ref('marksmanship')
const dv = ref(13)
const luck = ref(0)
const supplemental = ref(false)
const extraTime = ref(false)
const result = ref<CheckResult | null>(null)

function check() {
  if (!character.value) return
  result.value = resolveCheck({
    attribute: character.value.attributes[attributeKey.value] ?? 0,
    skill: character.value.skills[skillKey.value] ?? 0,
    die: rollDie(10),
    dv: dv.value,
    luckSpent: luck.value,
    supplemental: supplemental.value,
    extraTime: extraTime.value,
  })
  const attrLabel = ATTRIBUTES.find((item) => item.key === attributeKey.value)?.label || attributeKey.value
  const skillLabel = SKILLS.find((item) => item.key === skillKey.value)?.label || skillKey.value
  const payload = {
    label: `${attrLabel} + ${skillLabel} 检定`,
    values: [result.value.die],
    sum: result.value.total,
    source: 'check' as const,
  }
  dice.push(payload)
  if (lan.mode === 'client') lan.sendOp('dice.push', payload)
}
</script>

<template>
  <div v-if="character" class="space-y-3">
    <div class="grid gap-2 sm:grid-cols-2">
      <label class="block">
        <span class="neon-label">属性</span>
        <select v-model="attributeKey" class="hud-input">
          <option v-for="attr in ATTRIBUTES" :key="attr.key" :value="attr.key">{{ attr.label }} {{ character.attributes[attr.key] ?? 0 }}</option>
        </select>
      </label>
      <label class="block">
        <span class="neon-label">技能</span>
        <select v-model="skillKey" class="hud-input">
          <option v-for="skill in SKILLS" :key="skill.key" :value="skill.key">{{ skill.label }} {{ character.skills[skill.key] ?? 0 }}</option>
        </select>
      </label>
      <label class="block">
        <span class="neon-label">难度 DV</span>
        <select v-model.number="dv" class="hud-input">
          <option v-for="item in DV_TABLE" :key="item.value" :value="item.value">{{ item.value }} · {{ item.label }}</option>
        </select>
      </label>
      <label class="block">
        <span class="neon-label">消耗幸运</span>
        <input v-model.number="luck" type="number" min="0" :max="character.luck" class="hud-input" />
      </label>
    </div>

    <div class="flex flex-wrap gap-2">
      <label class="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[11px]">
        <input v-model="supplemental" type="checkbox" class="accent-cyan" />补充检定 +1
      </label>
      <label class="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[11px]">
        <input v-model="extraTime" type="checkbox" class="accent-cyan" />额外时间 +1
      </label>
    </div>

    <button type="button" class="hud-button w-full" @click="check">
      <Sparkles class="h-4 w-4" />执行技能检定
    </button>

    <div v-if="result" class="rounded-xl border p-4" :class="result.success ? 'border-mint/40 bg-mint/5' : 'border-danger/40 bg-danger/5'">
      <div class="flex items-end justify-between">
        <div>
          <p class="neon-label">检定结果</p>
          <p class="mt-1 font-mono text-3xl font-bold" :class="result.success ? 'text-mint' : 'text-danger'">{{ result.total }}</p>
        </div>
        <div class="text-right">
          <p class="font-mono text-xs text-muted">目标 {{ result.target }}</p>
          <p class="font-mono text-xs" :class="result.criticalSuccess ? 'text-volt' : result.criticalFailure ? 'text-danger' : 'text-mist'">
            {{ result.criticalSuccess ? '大成功' : result.criticalFailure ? '大失败' : result.success ? '成功' : '失败' }}
          </p>
        </div>
      </div>
      <ul class="mt-3 space-y-1 border-t border-white/10 pt-3 text-[11px] text-muted">
        <li v-for="(line, index) in result.explanation" :key="index">{{ line }}</li>
      </ul>
    </div>
  </div>

  <div v-else class="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-muted">
    当前没有可用角色卡，请先创建角色。
  </div>
</template>
