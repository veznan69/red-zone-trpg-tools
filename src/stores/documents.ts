import { defineStore } from 'pinia'
import { nanoid } from 'nanoid'
import type { DocumentFormat, DocumentRecord, DocumentSearchResult, ImportProgress } from '../types/documents'
import { deleteDocument, loadDocuments, saveDocument } from '../lib/db'
import { importDocument } from '../lib/importers'
import { suggestTools } from '../lib/toolHints'
import { notifyStoreCommit } from '../lib/lan/commitHook'

const HTML_CACHE = new Map<string, string>()

export const useDocumentsStore = defineStore('documents', {
  state: () => ({
    documents: [] as DocumentRecord[],
    currentId: '' as string,
    progress: null as ImportProgress | null,
    error: '' as string,
    query: '' as string,
    loaded: false,
  }),
  getters: {
    current: (state) => state.documents.find((doc) => doc.id === state.currentId),
    searchResults(state): DocumentSearchResult[] {
      const query = state.query.trim().toLowerCase()
      if (!query) return []
      const results: DocumentSearchResult[] = []
      for (const doc of state.documents) {
        for (const page of doc.pages) {
          const index = page.text.toLowerCase().indexOf(query)
          if (index >= 0) {
            results.push({
              documentId: doc.id,
              documentName: doc.name,
              page: page.page,
              snippet: page.text.slice(Math.max(0, index - 40), index + 100),
            })
          }
        }
      }
      return results.slice(0, 40)
    },
  },
  actions: {
    async initialize() {
      if (this.loaded) return
      this.documents = await loadDocuments()
      this.loaded = true
    },
    htmlFor(id: string): string {
      return HTML_CACHE.get(id) || ''
    },
    setHtml(id: string, html: string) {
      HTML_CACHE.set(id, html)
    },
    async addFiles(files: FileList | File[]) {
      this.error = ''
      for (const file of Array.from(files)) {
        try {
          this.progress = { name: file.name, loaded: 0, total: file.size || 1, stage: '解析中' }
          const result = await importDocument(file, (loaded, total) => {
            if (this.progress) {
              this.progress.loaded = loaded
              this.progress.total = total
            }
          })
          const fullText = result.pages.map((page) => page.text).join('\n')
          const id = nanoid(10)
          const suggested = suggestTools(fullText)
          const record: DocumentRecord = {
            id,
            name: file.name,
            format: result.format,
            blobKey: `doc-${id}`,
            size: file.size,
            pages: result.pages,
            suggestedTools: suggested,
            enabledTools: suggested,
            importedAt: Date.now(),
          }
          await saveDocument(record, file)
          this.documents.unshift(record)
          if (result.html) this.setHtml(id, result.html)
          this.currentId = id
        } catch (error) {
          this.error = error instanceof Error ? error.message : '导入失败'
          console.error('文档导入失败', error)
        }
      }
      this.progress = null
      notifyStoreCommit('documents')
    },
    async remove(id: string) {
      const doc = this.documents.find((item) => item.id === id)
      if (!doc) return
      await deleteDocument(id, doc.blobKey)
      this.documents = this.documents.filter((item) => item.id !== id)
      HTML_CACHE.delete(id)
      if (this.currentId === id) this.currentId = ''
      notifyStoreCommit('documents')
    },
    open(id: string) {
      this.currentId = id
      notifyStoreCommit('documents')
    },
    toggleTool(id: string, toolId: string) {
      const doc = this.documents.find((item) => item.id === id)
      if (!doc) return
      doc.enabledTools = doc.enabledTools.includes(toolId)
        ? doc.enabledTools.filter((item) => item !== toolId)
        : [...doc.enabledTools, toolId]
      notifyStoreCommit('documents')
    },
    applyImported(records: DocumentRecord[]) {
      this.documents = records
      this.currentId = records[0]?.id || ''
      this.loaded = true
    },
  },
})
