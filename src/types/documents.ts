export type DocumentFormat = 'pdf' | 'docx' | 'txt' | 'md'

export interface DocumentPage {
  page: number
  text: string
}

export interface DocumentRecord {
  id: string
  name: string
  format: DocumentFormat
  blobKey: string
  size: number
  pages: DocumentPage[]
  suggestedTools: string[]
  enabledTools: string[]
  importedAt: number
}

export interface ImportProgress {
  name: string
  loaded: number
  total: number
  stage: string
}

export interface DocumentSearchResult {
  documentId: string
  documentName: string
  page: number
  snippet: string
}
