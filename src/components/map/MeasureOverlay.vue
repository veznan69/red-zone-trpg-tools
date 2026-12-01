<script setup lang="ts">
import { DV_TABLE } from '../../data/cyberpunk-red'
</script>

<template>
  <div class="space-y-2">
    <p class="text-[11px] leading-5 text-muted">选择“测距”工具依次点击两格，系统按方格距离给出移动格数与近似米数；每格按 2 米计算。</p>
    <div class="grid grid-cols-2 gap-1.5">
      <div v-for="item in DV_TABLE" :key="item.value" class="rounded-lg border border-white/5 bg-void/40 px-2 py-1.5 font-mono text-[10px] text-muted">
        DV {{ item.value }} · {{ item.label }}
      </div>
    </div>
    <p class="text-[10px] leading-5 text-muted">射线经过全掩体会被阻断；半掩体提供防护但不完全阻挡视线。</p>
  </div>
</template>
