import type { DocumentPage } from '../../types/documents'

export async function importText(file: File): Promise<DocumentPage[]> {
  const buffer = await file.arrayBuffer()
  let text = new TextDecoder('utf-8').decode(buffer)
  if (text.includes('\uFFFD')) {
    text = new TextDecoder('gb18030').decode(buffer)
  }
  const pages = text
    .split(/\n{3,}/)
    .filter((section) => section.trim().length > 0)
    .map((section, index) => ({ page: index + 1, text: section.trim() }))
  return pages.length ? pages : [{ page: 1, text }]
}
