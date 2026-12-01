<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BookOpen, ChevronLeft, ChevronRight, Search } from 'lucide-vue-next'
import { useDocumentsStore } from '../../stores/documents'

const store = useDocumentsStore()
const activePage = ref(1)
const localQuery = ref('')

const current = computed(() => store.current)
const page = computed(() => current.value?.pages.find((item) => item.page === activePage.value) || current.value?.pages[0])

watch(() => store.currentId, () => {
  activePage.value = 1
})

watch(localQuery, (value) => {
  store.query = value
})

function highlighted(text: string): string {
  const query = localQuery.value.trim()
  if (!query) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(new RegExp(escaped, 'gi'), (match) => `<mark class="bg-volt/30 text-volt">${match}</mark>`)
}

function jump(result: { documentId: string; page: number }) {
  store.open(result.documentId)
  activePage.value = result.page
}
</script>

<template>
  <div v-if="current" class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <div class="relative min-w-[180px] flex-1">
        <Search class="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        <input v-model="localQuery" class="hud-input pl-9" placeholder="在剧本中检索关键词" />
      </div>
      <span class="hud-chip">{{ current.pages.length }} 段</span>
    </div>

    <div v-if="store.searchResults.length" class="max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-void/50 p-2">
      <button
        v-for="(result, index) in store.searchResults"
        :key="`${result.documentId}-${result.page}-${index}`"
        type="button"
        class="block w-full rounded-lg px-2 py-1.5 text-left text-[11px] hover:bg-white/5"
        @click="jump(result)"
      >
        <span class="font-mono text-cyan">{{ result.documentName }} · 第{{ result.page }}段</span>
        <span class="block truncate text-muted">{{ result.snippet }}</span>
      </button>
    </div>

    <div v-if="store.htmlFor(current.id)" class="prose prose-invert max-h-[55vh] overflow-y-auto rounded-xl border border-white/10 bg-void/60 p-4 text-sm leading-7" v-html="store.htmlFor(current.id)" />

    <article v-else-if="page" class="max-h-[55vh] overflow-y-auto rounded-xl border border-white/10 bg-void/60 p-4">
      <div class="mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
        <BookOpen class="h-3.5 w-3.5 text-cyan" />
        <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan">段落 {{ page.page }}</span>
      </div>
      <p class="whitespace-pre-wrap text-sm leading-7 text-mist" v-html="highlighted(page.text)" />
    </article>

    <div class="flex items-center justify-between">
      <button type="button" class="hud-button !px-2.5 !py-1.5" :disabled="activePage <= 1" @click="activePage--">
        <ChevronLeft class="h-3.5 w-3.5" />上一段
      </button>
      <span class="font-mono text-[10px] text-muted">{{ activePage }} / {{ current.pages.length }}</span>
      <button type="button" class="hud-button !px-2.5 !py-1.5" :disabled="activePage >= current.pages.length" @click="activePage++">
        下一段<ChevronRight class="h-3.5 w-3.5" />
      </button>
    </div>
  </div>

  <div v-else class="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-muted">
    选择或导入一份剧本后，这里会显示可检索的文本内容。
  </div>
</template>
