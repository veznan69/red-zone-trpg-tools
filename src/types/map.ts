export type MapMode = 'grid' | 'image'

export interface GridConfig {
  cellSize: number
  cols: number
  rows: number
}

export interface ImageConfig {
  blobKey: string
  width: number
  height: number
  name: string
}

export interface MapToken {
  id: string
  x: number
  y: number
  label: string
  color: string
  kind: 'player' | 'npc' | 'enemy'
  hp: number
  maxHp: number
  visibleToPlayers: boolean
}

export interface MapMarker {
  id: string
  x: number
  y: number
  label: string
  kind: 'clue' | 'danger' | 'cover-half' | 'cover-full' | 'note'
  visibleToPlayers: boolean
}

export interface MapLine {
  id: string
  points: number[]
  color: string
  visibleToPlayers: boolean
}

export type FogCell = string

export interface MapState {
  version: number
  title?: string
  mode: MapMode
  grid: GridConfig
  image?: ImageConfig
  tokens: MapToken[]
  markers: MapMarker[]
  lines: MapLine[]
  fog: FogCell[]
  initiativeIds: string[]
  zoom: number
  activeTool: string
}

export type MapTool = 'select' | 'token' | 'marker' | 'line' | 'measure' | 'fog' | 'erase'
