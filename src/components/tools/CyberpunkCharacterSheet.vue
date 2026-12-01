<script setup lang="ts">
import { computed, ref } from 'vue'
import { ATTRIBUTES, SKILLS } from '../../data/cyberpunk-red'
import { ROLE_PRESETS } from '../../data/cyberpunkCodex'
import { useSessionStore } from '../../stores/session'
import { useLanStore } from '../../stores/lan'
import Input from '../ui/Input.vue'

const session = useSessionStore()
const lan = useLanStore()
const character = computed(() => session.activeCharacter())
const selectedPreset = ref(ROLE_PRESETS[0]?.name || '')

function applyPreset() {
  if (!character.value) return
  const preset = ROLE_PRESETS.find((role) => role.name === selectedPreset.value)
  if (!preset) return
  commit(character.value.id, {
    role: preset.name,
    handle: preset.ability,
    attributes: { ...preset.attributes },
    skills: { ...preset.skills },
    weapons: preset.weapons,
    armor: preset.armor,
  })
}

function commit(id: string, change: Record<string, unknown>) {
  session.updateCharacter(id, change)
  if (lan.mode === 'client') lan.sendOp('session.updateCharacter', { id, ...change })
}

function patch(key: string, value: string | number) {
  if (!character.value) return
  commit(character.value.id, { [key]: value })
}

function patchAttribute(key: string, value: number) {
  if (!character.value) return
  commit(character.value.id, { attributes: { ...character.value.attributes, [key]: value } })
}

function patchSkill(key: string, value: number) {
  if (!character.value) return
  commit(character.value.id, { skills: { ...character.value.skills, [key]: value } })
}
</script>

<template>
  <div v-if="character" class="space-y-4">
    <div class="flex flex-wrap items-end gap-2 rounded-xl border border-white/10 bg-void/40 p-3">
      <label class="min-w-[160px] flex-1">
        <span class="neon-label">身份模板</span>
        <select v-model="selectedPreset" class="hud-input">
          <option v-for="role in ROLE_PRESETS" :key="role.key" :value="role.name">{{ role.name }} · {{ role.ability }}</option>
        </select>
      </label>
      <button type="button" class="hud-button" @click="applyPreset">应用模板</button>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <Input label="角色名" :model-value="character.name" @update:model-value="(v) => patch('name', String(v))" />
      <Input label="身份" :model-value="character.handle" @update:model-value="(v) => patch('handle', String(v))" />
      <Input label="职业" :model-value="character.role" @update:model-value="(v) => patch('role', String(v))" />
      <Input label="幸运" type="number" :model-value="character.luck" @update:model-value="(v) => patch('luck', Number(v))" />
    </div>

    <div class="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <Input
        v-for="attr in ATTRIBUTES"
        :key="attr.key"
        :label="`${attr.label} ${attr.abbr}`"
        type="number"
        :model-value="character.attributes[attr.key] ?? 0"
        @update:model-value="(v) => patchAttribute(attr.key, Number(v))"
      />
    </div>

    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Input label="生命值" type="number" :model-value="character.hp" @update:model-value="(v) => patch('hp', Number(v))" />
      <Input label="生命上限" type="number" :model-value="character.maxHp" @update:model-value="(v) => patch('maxHp', Number(v))" />
      <Input label="人性" type="number" :model-value="character.humanity" @update:model-value="(v) => patch('humanity', Number(v))" />
      <Input label="人性上限" type="number" :model-value="character.maxHumanity" @update:model-value="(v) => patch('maxHumanity', Number(v))" />
    </div>

    <div>
      <p class="neon-label mb-2">技能</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Input
          v-for="skill in SKILLS"
          :key="skill.key"
          :label="skill.label"
          type="number"
          :model-value="character.skills[skill.key] ?? 0"
          @update:model-value="(v) => patchSkill(skill.key, Number(v))"
        />
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <Input label="护甲值" type="number" :model-value="character.armor" @update:model-value="(v) => patch('armor', Number(v))" />
      <Input label="武器" :model-value="character.weapons" @update:model-value="(v) => patch('weapons', String(v))" />
      <Input label="义体" :model-value="character.cyberware" @update:model-value="(v) => patch('cyberware', String(v))" />
    </div>

    <label class="block">
      <span class="neon-label">角色笔记</span>
      <textarea
        class="hud-input min-h-24 resize-y"
        :value="character.notes"
        @input="patch('notes', ($event.target as HTMLTextAreaElement).value)"
      />
    </label>
  </div>
</template>
