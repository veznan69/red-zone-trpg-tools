import Dexie, { type Table } from 'dexie'
import type { DocumentRecord } from '../types/documents'

interface BlobRecord {
  key: string
  blob: Blob
  name: string
  createdAt: number
}

class TableDatabase extends Dexie {
  documents!: Table<DocumentRecord, string>
  blobs!: Table<BlobRecord, string>

  constructor() {
    super('red-zone-tools')
    this.version(1).stores({
      documents: 'id, name, format, importedAt',
      blobs: 'key, name, createdAt',
    })
  }
}

export const db = new TableDatabase()

export async function saveDocument(record: DocumentRecord, blob: Blob): Promise<void> {
  await db.transaction('rw', db.documents, db.blobs, async () => {
    await db.documents.put(record)
    await db.blobs.put({ key: record.blobKey, blob, name: record.name, createdAt: Date.now() })
  })
}

export async function loadDocuments(): Promise<DocumentRecord[]> {
  return db.documents.orderBy('importedAt').reverse().toArray()
}

export async function deleteDocument(id: string, blobKey: string): Promise<void> {
  await db.transaction('rw', db.documents, db.blobs, async () => {
    await db.documents.delete(id)
    await db.blobs.delete(blobKey)
  })
}

export async function loadBlob(key: string): Promise<Blob | undefined> {
  const record = await db.blobs.get(key)
  return record?.blob
}

export async function saveBlob(key: string, blob: Blob, name: string): Promise<void> {
  await db.blobs.put({ key, blob, name, createdAt: Date.now() })
}
