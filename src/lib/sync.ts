import { z } from 'zod'
import type { DocumentRecord } from '../types/documents'
import type { InitiativeEntry, SessionState } from '../types/session'
import type { MapState } from '../types/map'

export const SYNC_VERSION = 1

export const syncSchema = z.object({
  version: z.literal(SYNC_VERSION),
  exportedAt: z.number(),
  session: z.object({ title: z.string(), state: z.custom<SessionState>(), initiative: z.array(z.custom<InitiativeEntry>()) }),
  map: z.custom<MapState>(),
  mapLibrary: z.array(z.custom<MapState>()).optional(),
  mapActiveId: z.string().optional(),
  documents: z.array(z.custom<DocumentRecord>()),
})

export type SyncBundle = z.infer<typeof syncSchema>

export interface BundleInput {
  session: SessionState
  initiative: InitiativeEntry[]
  map: MapState
  mapLibrary?: MapState[]
  mapActiveId?: string
  documents: DocumentRecord[]
}

export function buildBundle(input: BundleInput): SyncBundle {
  return {
    version: SYNC_VERSION,
    exportedAt: Date.now(),
    session: {
      title: input.session.title,
      state: input.session,
      initiative: input.initiative,
    },
    map: input.map,
    mapLibrary: input.mapLibrary || [],
    mapActiveId: input.mapActiveId || '',
    documents: input.documents,
  }
}

export function parseBundle(raw: string): SyncBundle {
  const json: unknown = JSON.parse(raw)
  return syncSchema.parse(json)
}

export function downloadBundle(bundle: SyncBundle, filename: string): void {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function slugify(value: string): string {
  return value.replace(/[^\w\u4e00-\u9fa5-]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'session'
}
