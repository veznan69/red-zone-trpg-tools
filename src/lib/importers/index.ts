import type { DocumentFormat, DocumentPage } from '../../types/documents'
import { importDocx } from './docx'
import { importMarkdown } from './markdown'
import { importPdf } from './pdf'
import { importText } from './text'

export function detectFormat(name: string): DocumentFormat | null {
  const ext = name.split('.').pop()?.toLowerCase()
  if (ext === 'pdf') return 'pdf'
  if (ext === 'docx' || ext === 'doc') return 'docx'
  if (ext === 'md' || ext === 'markdown') return 'md'
  if (ext === 'txt') return 'txt'
  return null
}

export interface ImportResult {
  format: DocumentFormat
  pages: DocumentPage[]
  html?: string
}

export async function importDocument(file: File, onProgress?: (loaded: number, total: number) => void): Promise<ImportResult> {
  const format = detectFormat(file.name)
  if (!format) throw new Error(`不支持的格式：${file.name}`)

  if (format === 'pdf') {
    return { format, pages: await importPdf(file, onProgress) }
  }
  if (format === 'docx') {
    const result = await importDocx(file)
    return { format, pages: result.pages, html: result.html }
  }
  if (format === 'md') {
    const result = await importMarkdown(file)
    return { format, pages: result.pages, html: result.html }
  }
  return { format, pages: await importText(file) }
}
