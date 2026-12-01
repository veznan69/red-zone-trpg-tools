<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Shield, UserRound } from 'lucide-vue-next'
import { useSessionStore } from '../../stores/session'

const router = useRouter()
const session = useSessionStore()

function enter(role: 'gm' | 'player') {
  session.setRole(role)
  router.push({ name: role })
}
</script>

<template>
  <section class="grid gap-4 sm:grid-cols-2">
    <button
      type="button"
      class="glass-panel group p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-magenta/40 hover:shadow-magenta"
      @click="enter('gm')"
    >
      <div class="mb-4 flex items-center justify-between">
        <span class="grid h-11 w-11 place-items-center rounded-xl border border-magenta/40 bg-magenta/10 text-magenta">
          <Shield class="h-5 w-5" />
        </span>
        <span class="neon-label text-magenta">GAME MASTER</span>
      </div>
      <h2 class="text-lg">主持人终端</h2>
      <p class="mt-2 text-sm leading-6 text-muted">
        导入剧本与秘密线索，编辑战术地图，管理队伍状态与先攻顺序。秘密内容只对主持人可见。
      </p>
    </button>

    <button
      type="button"
      class="glass-panel group p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-neon"
      @click="enter('player')"
    >
      <div class="mb-4 flex items-center justify-between">
        <span class="grid h-11 w-11 place-items-center rounded-xl border border-cyan/40 bg-cyan/10 text-cyan">
          <UserRound class="h-5 w-5" />
        </span>
        <span class="neon-label">PLAYER</span>
      </div>
      <h2 class="text-lg">玩家终端</h2>
      <p class="mt-2 text-sm leading-6 text-muted">
        维护个人角色卡，投掷属性技能检定，查看只读地图与公开线索，记录跑团笔记。
      </p>
    </button>
  </section>
</template>
