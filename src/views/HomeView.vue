<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, FileText, Map, ShieldCheck, WifiOff } from 'lucide-vue-next'
import RoleSwitcher from '../components/app/RoleSwitcher.vue'
import Card from '../components/ui/Card.vue'
import { useDocumentsStore } from '../stores/documents'
import { useSessionStore } from '../stores/session'

const router = useRouter()
const documents = useDocumentsStore()
const session = useSessionStore()

onMounted(() => documents.initialize())
</script>

<template>
  <div class="space-y-8">
    <section class="glass-panel relative overflow-hidden px-5 py-10 sm:px-10 sm:py-14">
      <div class="scanlines" />
      <div class="relative z-10 max-w-3xl">
        <p class="neon-label mb-3">LOCAL TRPG TERMINAL / 本地跑团终端</p>
        <h1 class="neon-title text-3xl leading-tight sm:text-5xl">红区终端</h1>
        <p class="mt-4 max-w-2xl text-sm leading-7 text-mist sm:text-base">
          为《赛博朋克红》桌面跑团打造的全终端工具台。导入剧本、执行检定、调度战术地图，
          每台设备独立运行，通过会话文件手动交换数据，不依赖网络与服务器。
        </p>
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" class="hud-button" @click="router.push({ name: 'gm' })">
            进入主持人终端<ArrowRight class="h-4 w-4" />
          </button>
          <span class="hud-chip"><WifiOff class="h-3 w-3" />无需联网联机</span>
          <span class="hud-chip">当前会话：{{ session.state.title }}</span>
        </div>
      </div>
      <div class="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full border border-magenta/20 bg-magenta/5 blur-2xl" />
    </section>

    <section>
      <div class="mb-4 flex items-end justify-between">
        <div>
          <p class="neon-label">STEP 01</p>
          <h2 class="mt-1 text-xl">选择你的身份</h2>
        </div>
        <p class="hidden text-xs text-muted sm:block">随时可在顶部切换，切换不会清除本地数据</p>
      </div>
      <RoleSwitcher />
    </section>

    <section class="grid gap-4 md:grid-cols-3">
      <Card title="剧本库" subtitle="PDF / Word / Markdown / TXT">
        <FileText class="mb-3 h-6 w-6 text-cyan" />
        <p class="text-xs leading-6 text-muted">浏览器内解析文本，支持全文检索与关键词工具提示。已导入 {{ documents.documents.length }} 份文档。</p>
      </Card>
      <Card title="战术地图" subtitle="方格 + 图片双模式" accent="magenta">
        <Map class="mb-3 h-6 w-6 text-magenta" />
        <p class="text-xs leading-6 text-muted">拖拽棋子、标记掩体与线索、绘制迷雾，按格测量移动和射程，导出 PNG 或 JSON。</p>
      </Card>
      <Card title="规则工具" subtitle="赛博朋克红内置规则" accent="volt">
        <ShieldCheck class="mb-3 h-6 w-6 text-volt" />
        <p class="text-xs leading-6 text-muted">属性 + 技能 + 1d10 检定、DV 难度表、大成功与大失败、先攻与战斗动作速查。</p>
      </Card>
    </section>

    <footer class="border-t border-white/5 pt-5 text-[11px] leading-6 text-muted">
      数据保存在当前浏览器本地。跨设备同步请在“规则 / 同步”页导出会话 JSON，并通过任意聊天工具发送给同桌玩家。
    </footer>
  </div>
</template>
