<script setup lang="ts">
import { DV_TABLE, CHECK_RULES, COMBAT_RULES } from '../../data/cyberpunk-red'
</script>

<template>
  <div class="space-y-5">
    <div>
      <p class="neon-label mb-2">任务难度值</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div v-for="item in DV_TABLE" :key="item.value" class="rounded-lg border border-white/10 bg-void/40 p-2.5">
          <p class="font-mono text-lg font-bold text-cyan">{{ item.value }}</p>
          <p class="text-[11px] text-white">{{ item.label }}</p>
          <p class="mt-0.5 text-[10px] text-muted">{{ item.description }}</p>
        </div>
      </div>
    </div>

    <div>
      <p class="neon-label mb-2">检定规则</p>
      <ul class="space-y-2">
        <li v-for="rule in CHECK_RULES" :key="rule" class="flex gap-2 text-xs leading-6 text-mist">
          <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" />{{ rule }}
        </li>
      </ul>
    </div>

    <div>
      <p class="neon-label mb-2 text-magenta">战斗规则</p>
      <ul class="space-y-2">
        <li v-for="rule in COMBAT_RULES" :key="rule" class="flex gap-2 text-xs leading-6 text-mist">
          <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-magenta" />{{ rule }}
        </li>
      </ul>
    </div>
  </div>
</template>
