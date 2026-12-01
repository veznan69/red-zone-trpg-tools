import { defineStore } from 'pinia'
import { nanoid } from 'nanoid'
import type { FogCell, ImageConfig, MapLine, MapMarker, MapMode, MapState, MapTool, MapToken } from '../types/map'
import { notifyStoreCommit } from '../lib/lan/commitHook'

const MAP_KEY = 'red-zone-map-v1'
const MAP_LIBRARY_KEY = 'red-zone-map-library-v1'

function defaultMap(): MapState {
  return {
    version: 1,
    title: '霓虹雨夜 · 仓库区',
    mode: 'grid',
    grid: { cellSize: 44, cols: 20, rows: 14 },
    tokens: [
      { id: nanoid(8), x: 3, y: 4, label: '零号', color: '#00F0FF', kind: 'player', hp: 35, maxHp: 35, visibleToPlayers: true },
      { id: nanoid(8), x: 7, y: 6, label: '银牙', color: '#FF2BD6', kind: 'npc', hp: 20, maxHp: 20, visibleToPlayers: true },
      { id: nanoid(8), x: 14, y: 9, label: '巡逻员', color: '#FF3B6B', kind: 'enemy', hp: 25, maxHp: 25, visibleToPlayers: false },
    ],
    markers: [
      { id: nanoid(8), x: 9, y: 3, label: '半掩体', kind: 'cover-half', visibleToPlayers: true },
      { id: nanoid(8), x: 12, y: 8, label: '线索：弹壳', kind: 'clue', visibleToPlayers: true },
      { id: nanoid(8), x: 16, y: 4, label: '危险区', kind: 'danger', visibleToPlayers: false },
    ],
    lines: [],
    fog: [],
    initiativeIds: [],
    zoom: 1,
    activeTool: 'select',
  }
}

function readMap(): MapState {
  const raw = localStorage.getItem(MAP_KEY)
  if (!raw) return defaultMap()
  try {
    return { ...defaultMap(), ...(JSON.parse(raw) as MapState) }
  } catch (error) {
    console.error('地图数据解析失败', error)
    return defaultMap()
  }
}

function readLibrary(): MapState[] {
  const raw = localStorage.getItem(MAP_LIBRARY_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as MapState[]
  } catch (error) {
    console.error('地图库解析失败', error)
    return []
  }
}

export const useMapStore = defineStore('map', {
  state: () => ({
    state: readMap(),
    library: readLibrary(),
    activeId: localStorage.getItem('red-zone-map-active-v1') || '',
  }),
  actions: {
    persist() {
      localStorage.setItem(MAP_KEY, JSON.stringify(this.state))
      notifyStoreCommit('map')
    },
    persistLibrary() {
      localStorage.setItem(MAP_LIBRARY_KEY, JSON.stringify(this.library))
      localStorage.setItem('red-zone-map-active-v1', this.activeId)
      notifyStoreCommit('map')
    },
    setTitle(title: string) {
      this.state.title = title
      this.persist()
    },
    saveToLibrary() {
      const entry = JSON.parse(JSON.stringify(this.state)) as MapState
      const index = this.library.findIndex((item) => item.title === entry.title)
      if (index >= 0) this.library[index] = entry
      else this.library.push(entry)
      this.activeId = entry.title || ''
      this.persistLibrary()
    },
    selectFromLibrary(title: string) {
      const entry = this.library.find((item) => item.title === title)
      if (!entry) return
      this.state = JSON.parse(JSON.stringify(entry)) as MapState
      this.activeId = title
      this.persist()
      this.persistLibrary()
    },
    removeFromLibrary(title: string) {
      this.library = this.library.filter((item) => item.title !== title)
      if (this.activeId === title) this.activeId = ''
      this.persistLibrary()
    },
    setMode(mode: MapMode) {
      this.state.mode = mode
      this.persist()
    },
    setTool(tool: MapTool) {
      this.state.activeTool = tool
      this.persist()
    },
    setGrid(patch: Partial<MapState['grid']>) {
      this.state.grid = { ...this.state.grid, ...patch }
      this.persist()
    },
    setZoom(zoom: number) {
      this.state.zoom = Math.min(2.5, Math.max(0.5, zoom))
      this.persist()
    },
    setImage(image: ImageConfig | undefined) {
      this.state.image = image
      this.persist()
    },
    addToken(token: Omit<MapToken, 'id'>) {
      this.state.tokens.push({ ...token, id: nanoid(8) })
      this.persist()
    },
    updateToken(id: string, patch: Partial<MapToken>) {
      const token = this.state.tokens.find((item) => item.id === id)
      if (token) Object.assign(token, patch)
      this.persist()
    },
    removeToken(id: string) {
      this.state.tokens = this.state.tokens.filter((item) => item.id !== id)
      this.persist()
    },
    addMarker(marker: Omit<MapMarker, 'id'>) {
      this.state.markers.push({ ...marker, id: nanoid(8) })
      this.persist()
    },
    updateMarker(id: string, patch: Partial<MapMarker>) {
      const marker = this.state.markers.find((item) => item.id === id)
      if (marker) Object.assign(marker, patch)
      this.persist()
    },
    removeMarker(id: string) {
      this.state.markers = this.state.markers.filter((item) => item.id !== id)
      this.persist()
    },
    addLine(line: Omit<MapLine, 'id'>) {
      this.state.lines.push({ ...line, id: nanoid(8) })
      this.persist()
    },
    removeLine(id: string) {
      this.state.lines = this.state.lines.filter((item) => item.id !== id)
      this.persist()
    },
    toggleFog(cell: FogCell) {
      this.state.fog = this.state.fog.includes(cell) ? this.state.fog.filter((item) => item !== cell) : [...this.state.fog, cell]
      this.persist()
    },
    clearFog() {
      this.state.fog = []
      this.persist()
    },
    setInitiative(ids: string[]) {
      this.state.initiativeIds = ids
      this.persist()
    },
    applyImported(state: MapState) {
      this.state = state
      this.persist()
    },
    applyImportedLibrary(library: MapState[], activeId = '') {
      this.library = Array.isArray(library) ? library : []
      this.activeId = activeId || ''
      this.persistLibrary()
    },
    reset() {
      this.state = defaultMap()
      this.persist()
    },
  },
})
