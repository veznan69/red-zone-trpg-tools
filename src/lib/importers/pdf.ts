import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { DocumentPage } from '../../types/documents'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export async function importPdf(
  file: File,
  onProgress?: (loaded: number, total: number) => void,
): Promise<DocumentPage[]> {
  const buffer = await file.arrayBuffer()
  const task = pdfjs.getDocument({ data: buffer })
  task.onProgress = ({ loaded, total }) => onProgress?.(loaded, total)
  const pdf = await task.promise
  const pages: DocumentPage[] = []

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    const text = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    pages.push({ page: pageNumber, text })
    onProgress?.(pageNumber, pdf.numPages)
  }

  await pdf.destroy()
  return pages
}
