import type { RoomSnapshot } from '../../types/lan'
import { useSessionStore } from '../../stores/session'
import { useMapStore } from '../../stores/map'
import { useDocumentsStore } from '../../stores/documents'
import { useDiceStore } from '../../stores/dice'
import { withRemoteApply } from './commitHook'

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function buildSnapshot(): RoomSnapshot {
  const session = useSessionStore()
  const map = useMapStore()
  const documents = useDocumentsStore()
  const dice = useDiceStore()
  const { role: _role, ...sessionState } = session.state
  return {
    session: clone(sessionState),
    initiative: clone(session.initiative),
    map: clone(map.state),
    mapLibrary: clone(map.library),
    mapActiveId: map.activeId,
    documents: clone(documents.documents),
    currentDocumentId: documents.currentId,
    dice: clone(dice.events),
  }
}

function visibleMap<T extends RoomSnapshot['map']>(mapState: T, viewerRole: 'gm' | 'player'): T {
  if (viewerRole === 'gm') return mapState
  return {
    ...mapState,
    tokens: mapState.tokens.filter((token) => token.visibleToPlayers),
    markers: mapState.markers.filter((marker) => marker.visibleToPlayers),
    lines: mapState.lines.filter((line) => line.visibleToPlayers),
  }
}

export function publicSnapshot(snapshot: RoomSnapshot, viewerRole: 'gm' | 'player'): RoomSnapshot {
  const safe = clone(snapshot)
  safe.mapLibrary = Array.isArray(safe.mapLibrary) ? safe.mapLibrary : []
  safe.mapActiveId = safe.mapActiveId || ''
  if (viewerRole === 'player') {
    safe.session.secrets = ''
    safe.map = visibleMap(safe.map, viewerRole)
    safe.mapLibrary = safe.mapLibrary.map((entry) => visibleMap(entry, viewerRole))
  }
  return safe
}

export function applySnapshot(snapshot: RoomSnapshot, viewerRole: 'gm' | 'player'): void {
  const safe = publicSnapshot(snapshot, viewerRole)
  const session = useSessionStore()
  const map = useMapStore()
  const documents = useDocumentsStore()
  const dice = useDiceStore()
  withRemoteApply(() => {
    session.applyImported({ ...safe.session, role: session.state.role }, safe.initiative)
    map.applyImported(safe.map)
    map.applyImportedLibrary(safe.mapLibrary, safe.mapActiveId)
    documents.applyImported(safe.documents)
    if (safe.currentDocumentId) documents.open(safe.currentDocumentId)
    dice.applyImported(safe.dice)
  })
}

export function applyOperation(action: string, payload: Record<string, unknown>): void {
  const session = useSessionStore()
  const map = useMapStore()
  const dice = useDiceStore()
  withRemoteApply(() => {
    if (action === 'dice.push') {
      dice.push(payload as Omit<import('../../types/lan').DiceEvent, 'id' | 'at'>)
      return
    }
    if (action === 'dice.clear') {
      dice.clear()
      return
    }
    if (action.startsWith('map.')) {
      const name = action.slice(4)
      if (name === 'updateToken') map.updateToken(String(payload.id), payload as never)
      else if (name === 'addToken') map.addToken(payload as never)
      else if (name === 'removeToken') map.removeToken(String(payload.id))
      else if (name === 'addMarker') map.addMarker(payload as never)
      else if (name === 'updateMarker') map.updateMarker(String(payload.id), payload as never)
      else if (name === 'removeMarker') map.removeMarker(String(payload.id))
      else if (name === 'addLine') map.addLine(payload as never)
      else if (name === 'removeLine') map.removeLine(String(payload.id))
      else if (name === 'toggleFog') map.toggleFog(String(payload.cell))
      else if (name === 'clearFog') map.clearFog()
      else if (name === 'setGrid') map.setGrid(payload as never)
      else if (name === 'setMode') map.setMode(payload.mode as never)
      else if (name === 'setTool') map.setTool(payload.tool as never)
      return
    }
    if (action.startsWith('session.')) {
      const name = action.slice(8)
      if (name === 'updateCharacter') session.updateCharacter(String(payload.id), payload as never)
      else if (name === 'addMember') session.addMember(String(payload.name), payload.characterId as string | undefined)
      else if (name === 'setMemberStatus') session.setMemberStatus(String(payload.id), payload.status as never)
      else if (name === 'transferCharacter') session.transferCharacter(String(payload.memberId), String(payload.characterId))
      else if (name === 'addInitiative') session.addInitiative(payload as never)
      else if (name === 'removeInitiative') session.removeInitiative(String(payload.id))
      else if (name === 'clearInitiative') session.clearInitiative()
      else if (name === 'setInitiativeTurn') session.setInitiativeTurn(Number(payload.turn))
      else if (name === 'setNotes') session.setNotes(String(payload.value))
      else if (name === 'setSecrets') session.setSecrets(String(payload.value))
      else if (name === 'setTitle') session.setTitle(String(payload.value))
    }
  })
}
