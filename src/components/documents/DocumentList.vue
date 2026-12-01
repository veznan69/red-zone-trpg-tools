<script setup lang="ts">
import { computed } from 'vue'
import { Check, FileText, Trash2 } from 'lucide-vue-next'
import { useDocumentsStore } from '../../stores/documents'
import { TOOLS } from '../../data/defaultTools'

const store = useDocumentsStore()
const formatLabel: Record<string, string> = { pdf: 'PDF', docx: 'WORD', txt: 'TXT', md: 'MD' }

const toolNames = computed(() => Object.fromEntries(TOOLS.map((tool) => [tool.id, tool.name])))

function sizeLabel(size: number) {
  return size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`
}
</script>

<template>
  <div class="space-y-2">
    <button
      v-for="doc in store.documents"
      :key="doc.id"
      type="button"
      class="w-full rounded-xl border p-3 text-left transition-all"
      :class="store.currentId === doc.id ? 'border-cyan/50 bg-cyan/10' : 'border-white/10 bg-void/40 hover:border-white/25'"
      @click="store.open(doc.id)"
    >
      <div class="flex items-start gap-3">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-cyan">
          <FileText class="h-4 w-4" />
        </span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="truncate text-sm text-white">{{ doc.name }}</span>
            <span class="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-muted">{{ formatLabel[doc.format] }}</span>
          </div>
          <p class="mt-1 font-mono text-[10px] text-muted">{{ sizeLabel(doc.size) }} · {{ doc.pages.length }} 段 · {{ new Date(doc.importedAt).toLocaleDateString('zh-CN') }}</p>
          <div v-if="doc.suggestedTools.length" class="mt-2 flex flex-wrap gap-1.5">
            <span
              v-for="tool in doc.suggestedTools"
              :key="tool"
              class="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-wider transition-colors"
              :class="doc.enabledTools.includes(tool) ? 'border-cyan/40 bg-cyan/10 text-cyan' : 'border-white/10 text-muted'"
              @click.stop="store.toggleTool(doc.id, tool)"
            >
              <Check v-if="doc.enabledTools.includes(tool)" class="h-2.5 w-2.5" />
              {{ toolNames[tool] || tool }}
            </span>
          </div>
        </div>
        <span
          role="button"
          tabindex="0"
          class="rounded-lg p-1.5 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
          @click.stop="store.remove(doc.id)"
          @keydown.enter.stop="store.remove(doc.id)"
        >
          <Trash2 class="h-4 w-4" />
        </span>
      </div>
    </button>

    <p v-if="!store.documents.length" class="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-muted">
      尚无剧本文档，导入后可按关键词启用对应工具。
    </p>
  </div>
</template>
