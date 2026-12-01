import Konva from 'konva'
import type { MapState, MapToken } from '../../types/map'
import { cellKey } from './gridMath'

export interface MapLayers {
  grid: Konva.Layer
  scene: Konva.Layer
  overlay: Konva.Layer
}

export interface RenderOptions {
  layers: MapLayers
  stage: Konva.Stage
  state: MapState
  readonly: boolean
  image: HTMLImageElement | null
  hoverCell?: string
}

function tokenPosition(token: MapToken, state: MapState) {
  if (state.mode === 'grid') {
    const size = state.grid.cellSize
    return { x: token.x * size + size / 2, y: token.y * size + size / 2 }
  }
  return { x: token.x, y: token.y }
}

function drawGrid(layers: MapLayers, state: MapState, stage: Konva.Stage, image: HTMLImageElement | null) {
  layers.grid.destroyChildren()
  const { width, height } = stage.size()

  if (state.mode === 'image' && image) {
    const scale = Math.min(width / image.width, height / image.height)
    const drawWidth = image.width * scale
    const drawHeight = image.height * scale
    const node = new Konva.Image({ image, x: (width - drawWidth) / 2, y: (height - drawHeight) / 2, width: drawWidth, height: drawHeight })
    layers.grid.add(node)
    return
  }

  layers.grid.add(new Konva.Rect({ x: 0, y: 0, width, height, fill: '#070B14' }))
  const size = state.grid.cellSize
  for (let x = 0; x <= state.grid.cols; x += 1) {
    layers.grid.add(new Konva.Line({ points: [x * size, 0, x * size, state.grid.rows * size], stroke: '#15304A', strokeWidth: 1 }))
  }
  for (let y = 0; y <= state.grid.rows; y += 1) {
    layers.grid.add(new Konva.Line({ points: [0, y * size, state.grid.cols * size, y * size], stroke: '#15304A', strokeWidth: 1 }))
  }
}

function drawScene(layers: MapLayers, state: MapState, readonly: boolean) {
  layers.scene.destroyChildren()

  for (const line of state.lines) {
    if (readonly && !line.visibleToPlayers) continue
    layers.scene.add(new Konva.Line({ points: line.points, stroke: line.color, strokeWidth: 3, lineCap: 'round', dash: [8, 5] }))
  }

  const size = state.grid.cellSize
  for (const marker of state.markers) {
    if (readonly && !marker.visibleToPlayers) continue
    const x = state.mode === 'grid' ? marker.x * size + size / 2 : marker.x
    const y = state.mode === 'grid' ? marker.y * size + size / 2 : marker.y
    const color =
      marker.kind === 'clue' ? '#F7FF4A' : marker.kind === 'danger' ? '#FF3B6B' : marker.kind.startsWith('cover') ? '#7A5CFF' : '#00F0FF'
    const node = new Konva.Group({ x, y })
    node.add(new Konva.Circle({ radius: 11, fill: '#05070D', stroke: color, strokeWidth: 2 }))
    node.add(new Konva.Text({ text: marker.kind === 'clue' ? '?' : marker.kind === 'danger' ? '!' : marker.kind.startsWith('cover') ? 'C' : 'N', fontSize: 12, fontStyle: 'bold', fill: color, x: -5, y: -7 }))
    node.add(new Konva.Text({ text: marker.label, fontSize: 10, fill: '#A8BDD1', x: 15, y: -6 }))
    layers.scene.add(node)
  }

  for (const token of state.tokens) {
    if (readonly && !token.visibleToPlayers) continue
    const { x, y } = tokenPosition(token, state)
    const group = new Konva.Group({ x, y, draggable: !readonly, name: `token-${token.id}` })
    group.add(new Konva.Circle({ radius: 17, fill: '#05070D', stroke: token.color, strokeWidth: 3, shadowColor: token.color, shadowBlur: 12, shadowOpacity: 0.6 }))
    group.add(new Konva.Text({ text: token.label.slice(0, 4), fontSize: 10, fill: '#FFFFFF', x: -14, y: -6, width: 28, align: 'center' }))
    const ratio = Math.max(0, Math.min(1, token.hp / Math.max(1, token.maxHp)))
    group.add(new Konva.Rect({ x: -17, y: 22, width: 34, height: 4, fill: '#1A2440' }))
    group.add(new Konva.Rect({ x: -17, y: 22, width: 34 * ratio, height: 4, fill: ratio > 0.4 ? '#39FF88' : '#FF3B6B' }))
    layers.scene.add(group)
  }
}

function drawOverlay(layers: MapLayers, state: MapState, stage: Konva.Stage, readonly: boolean, hoverCell?: string) {
  layers.overlay.destroyChildren()
  const size = state.grid.cellSize

  for (const cell of state.fog) {
    const [x, y] = cell.split(':').map(Number)
    if (state.mode === 'grid') {
      layers.overlay.add(new Konva.Rect({ x: x * size, y: y * size, width: size, height: size, fill: 'rgba(3,5,10,0.86)' }))
    } else {
      layers.overlay.add(new Konva.Rect({ x, y, width: 64, height: 64, fill: 'rgba(3,5,10,0.86)', cornerRadius: 12 }))
    }
  }

  if (state.mode === 'grid' && hoverCell) {
    const [x, y] = hoverCell.split(':').map(Number)
    layers.overlay.add(new Konva.Rect({ x: x * size, y: y * size, width: size, height: size, stroke: '#00F0FF', strokeWidth: 1, dash: [5, 4] }))
  }

  if (readonly) {
    layers.overlay.add(new Konva.Text({ text: '只读视图', x: stage.width() - 90, y: 12, fontSize: 11, fill: '#6F8199' }))
  }
}

export function renderMap(options: RenderOptions): void {
  drawGrid(options.layers, options.state, options.stage, options.image)
  drawScene(options.layers, options.state, options.readonly)
  drawOverlay(options.layers, options.state, options.stage, options.readonly, options.hoverCell)
  options.layers.grid.batchDraw()
  options.layers.scene.batchDraw()
  options.layers.overlay.batchDraw()
}

export { cellKey }
