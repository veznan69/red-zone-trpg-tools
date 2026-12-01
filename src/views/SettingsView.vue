<script setup lang="ts">
import { AlertTriangle, Database, Info } from 'lucide-vue-next'
import Card from '../components/ui/Card.vue'
import DVTable from '../components/tools/DVTable.vue'
import SyncPanel from '../components/app/SyncPanel.vue'
import { useMapStore } from '../stores/map'
import { useSessionStore } from '../stores/session'
import { ref } from 'vue'

const map = useMapStore()
const session = useSessionStore()
const confirmReset = ref(false)

function resetLocal() {
  if (!confirmReset.value) {
    confirmReset.value = true
    return
  }
  localStorage.clear()
  window.location.reload()
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <p class="neon-label">SYSTEM / 规则与同步</p>
      <h1 class="mt-1 text-2xl">规则速查与会话同步</h1>
      <p class="mt-1 text-xs text-muted">本机运行 · 数据保存在浏览器本地 · 通过 JSON 文件交换</p>
    </div>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card title="赛博朋克红规则速查" subtitle="DV、检定、移动与战斗">
        <DVTable />
      </Card>

      <div class="space-y-4">
        <Card title="会话同步" subtitle="导出 / 导入 JSON 文件">
          <SyncPanel />
        </Card>

        <Card title="本地数据" subtitle="浏览器存储状态">
          <div class="space-y-2 text-[11px] text-muted">
            <p class="flex items-center gap-2"><Database class="h-3.5 w-3.5 text-cyan" />会话：{{ session.state.title }} · {{ session.state.members.length }} 名成员</p>
            <p class="flex items-center gap-2"><Database class="h-3.5 w-3.5 text-magenta" />地图：{{ map.state.tokens.length }} 棋子 · {{ map.state.markers.length }} 标记</p>
            <p class="flex items-center gap-2"><Info class="h-3.5 w-3.5 text-volt" />剧本正文存于 IndexedDB，不会上传到任何服务器。</p>
          </div>
          <button type="button" class="mt-4 inline-flex items-center gap-2 rounded-lg border border-danger/30 px-3 py-2 text-[10px] text-danger hover:bg-danger/10" @click="resetLocal">
            <AlertTriangle class="h-3.5 w-3.5" />{{ confirmReset ? '再次点击确认清空全部本地数据' : '清空本地数据' }}
          </button>
        </Card>
      </div>
    </div>
  </div>
</template>
