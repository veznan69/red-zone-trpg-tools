<script setup lang="ts">
import { ref } from 'vue'
import { Download, Upload } from 'lucide-vue-next'
import { useSessionStore } from '../../stores/session'
import { useMapStore } from '../../stores/map'
import { useDocumentsStore } from '../../stores/documents'
import { buildBundle, downloadBundle, parseBundle, slugify } from '../../lib/sync'
import { useRouter } from 'vue-router'

const session = useSessionStore()
const map = useMapStore()
const documents = useDocumentsStore()
const router = useRouter()
const error = ref('')
const message = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

async function exportAll() {
  await documents.initialize()
  const bundle = buildBundle({
    session: session.state,
    initiative: session.initiative,
    map: map.state,
    mapLibrary: map.library,
    mapActiveId: map.activeId,
    documents: documents.documents,
  })
  downloadBundle(bundle, `red-zone-${slugify(session.state.title)}-${new Date().toISOString().slice(0, 10)}.json`)
  message.value = '会话文件已导出，可发送给同桌玩家。'
}

async function importAll(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  error.value = ''
  message.value = ''
  try {
    const bundle = parseBundle(await file.text())
    session.applyImported(bundle.session.state, bundle.session.initiative)
    map.applyImported(bundle.map)
    map.applyImportedLibrary(bundle.mapLibrary || [], bundle.mapActiveId || '')
    documents.applyImported(bundle.documents)
    message.value = `已导入：${bundle.session.state.title}（${bundle.documents.length} 份文档，${bundle.mapLibrary?.length || 0} 张地图）`
  } catch (reason) {
    error.value = reason instanceof Error ? `导入失败：${reason.message}` : '导入失败：文件格式不正确'
    console.error('同步文件导入失败', reason)
  }
  target.value = ''
  router.push({ name: session.state.role })
}
</script>

<template>
  <div class="space-y-3">
    <div class="grid gap-2 sm:grid-cols-2">
      <button type="button" class="hud-button" @click="exportAll"><Download class="h-4 w-4" />导出会话文件</button>
      <button type="button" class="hud-button-magenta" @click="fileInput?.click()"><Upload class="h-4 w-4" />导入会话文件</button>
    </div>
    <input ref="fileInput" type="file" accept="application/json,.json" class="hidden" @change="importAll" />
    <p v-if="message" class="text-[11px] text-mint">{{ message }}</p>
    <p v-if="error" class="text-[11px] text-danger">{{ error }}</p>
    <p class="text-[11px] leading-5 text-muted">
      每人设备独立运行。主持人导出 JSON 后发给玩家，玩家导入即可获得相同的地图、队伍与剧本文本；再次修改后重复此流程。
    </p>
  </div>
</template>
