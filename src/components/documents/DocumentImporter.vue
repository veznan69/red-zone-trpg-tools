<script setup lang="ts">
import { ref } from 'vue'
import { FileUp, UploadCloud } from 'lucide-vue-next'
import { useDocumentsStore } from '../../stores/documents'

const store = useDocumentsStore()
const dragging = ref(false)
const input = ref<HTMLInputElement | null>(null)

function onDrop(event: DragEvent) {
  dragging.value = false
  if (event.dataTransfer?.files) store.addFiles(event.dataTransfer.files)
}

function choose() {
  input.value?.click()
}
</script>

<template>
  <div>
    <button
      type="button"
      class="group flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-cyan/25 bg-cyan/5 px-4 py-7 text-center transition-all hover:border-cyan/60 hover:bg-cyan/10"
      :class="dragging ? 'border-cyan bg-cyan/10' : ''"
      @click="choose"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <UploadCloud class="mb-3 h-8 w-8 text-cyan" />
      <span class="font-mono text-xs uppercase tracking-[0.16em] text-white">拖入剧本或点击选择</span>
      <span class="mt-1 text-[11px] text-muted">支持 PDF · Word(docx) · Markdown · TXT，最大建议 200MB</span>
    </button>
    <input
      ref="input"
      type="file"
      multiple
      accept=".pdf,.docx,.doc,.txt,.md,.markdown"
      class="hidden"
      @change="(event) => { const target = event.target as HTMLInputElement; if (target.files) store.addFiles(target.files); target.value = '' }"
    />

    <div v-if="store.progress" class="mt-3 rounded-xl border border-white/10 bg-void/50 p-3">
      <div class="mb-2 flex items-center justify-between gap-3 text-[11px]">
        <span class="truncate text-white">{{ store.progress.name }}</span>
        <span class="font-mono text-cyan">{{ store.progress.stage }}</span>
      </div>
      <div class="h-1.5 overflow-hidden rounded-full bg-edge">
        <div
          class="h-full rounded-full bg-gradient-to-r from-cyan to-magenta transition-all duration-200"
          :style="{ width: `${Math.min(100, (store.progress.loaded / Math.max(1, store.progress.total)) * 100)}%` }"
        />
      </div>
    </div>

    <p v-if="store.error" class="mt-3 flex items-center gap-2 text-xs text-danger">
      <FileUp class="h-3.5 w-3.5" />{{ store.error }}
    </p>
  </div>
</template>
