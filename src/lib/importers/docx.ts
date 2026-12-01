import mammoth from 'mammoth'
import DOMPurify from 'dompurify'
import type { DocumentPage } from '../../types/documents'

export async function importDocx(file: File): Promise<{ pages: DocumentPage[]; html: string }> {
  const buffer = await file.arrayBuffer()
  const htmlResult = await mammoth.convertToHtml({ arrayBuffer: buffer })
  const textResult = await mammoth.extractRawText({ arrayBuffer: buffer })
  const html = DOMPurify.sanitize(htmlResult.value)
  const lines = textResult.value.split(/\n{2,}/).filter((line) => line.trim().length > 0)
  const pages = lines.map((line, index) => ({ page: index + 1, text: line.trim() }))
  return { pages: pages.length ? pages : [{ page: 1, text: textResult.value }], html }
}
