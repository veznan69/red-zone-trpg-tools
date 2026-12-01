import type { DocumentRecord } from './documents'
import type { MapState } from './map'
import type { InitiativeEntry, SessionState } from './session'

export type RoomMode = 'offline' | 'host' | 'client'
export type ConnectionStatus = 'idle' | 'starting' | 'connected' | 'reconnecting' | 'error'

export interface DiceEvent {
  id: string
  at: number
  label: string
  values: number[]
  sum: number
  source: 'dice' | 'check'
}

export interface RoomSnapshot {
  session: Omit<SessionState, 'role'>
  initiative: InitiativeEntry[]
  map: MapState
  mapLibrary: MapState[]
  mapActiveId: string
  documents: DocumentRecord[]
  currentDocumentId: string
  dice: DiceEvent[]
}

export interface RoomInfo {
  name: string
  host: string
  port: number
}

export interface LanMessageBase {
  type: string
  version: number
}

export interface HelloMessage extends LanMessageBase {
  type: 'hello'
  pin: string
  role: 'gm' | 'player'
}

export interface WelcomeMessage extends LanMessageBase {
  type: 'welcome'
  role: 'gm' | 'player'
  snapshot: RoomSnapshot
}

export interface SnapshotMessage extends LanMessageBase {
  type: 'snapshot'
  snapshot: RoomSnapshot
}

export interface OperationMessage extends LanMessageBase {
  type: 'op'
  id: string
  action: string
  payload: Record<string, unknown>
}

export interface ErrorMessage extends LanMessageBase {
  type: 'error'
  message: string
}

export type LanMessage = HelloMessage | WelcomeMessage | SnapshotMessage | OperationMessage | ErrorMessage
