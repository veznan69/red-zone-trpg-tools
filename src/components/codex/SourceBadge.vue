<script setup lang="ts">
import { computed } from 'vue'
import type { CodexSource } from '../../types/codex'

const props = defineProps<{ source?: CodexSource }>()

const label = computed(() => {
  const source = props.source
  if (!source) return '来源未标注'
  if (source.kind === 'rulebook-preview') return source.page ? `规则书预览版 p.${source.page}` : '规则书预览版'
  if (source.kind === 'character-sheet') return source.page ? `人物卡 p.${source.page}` : '人物卡'
  if (source.kind === 'custom') return '自定义'
  return '推导 / 待核验'
})

const tone = computed(() => {
  if (props.source?.kind === 'rulebook-preview') return 'text-cyan border-cyan/30 bg-cyan/10'
  if (props.source?.kind === 'character-sheet') return 'text-emerald-300 border-emerald-400/30 bg-emerald-400/10'
  if (props.source?.kind === 'custom') return 'text-magenta border-magenta/30 bg-magenta/10'
  return 'text-amber border-amber/30 bg-amber/10'
})
</script>

<template>
  <span class="rounded-md border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider" :class="tone" :title="source?.note">
    {{ label }}
  </span>
</template>
