import { marked } from 'marked'
import DOMPurify from 'dompurify'
import type { DocumentPage } from '../../types/documents'

export async function importMarkdown(file: File): Promise<{ pages: DocumentPage[]; html: string }> {
  const text = await file.text()
  const html = DOMPurify.sanitize(await marked.parse(text))
  const pages = text
    .split(/\n{3,}/)
    .filter((section) => section.trim().length > 0)
    .map((section, index) => ({ page: index + 1, text: section.trim() }))
  return { pages: pages.length ? pages : [{ page: 1, text }], html }
}
