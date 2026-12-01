<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Konva from 'konva'
import { useMapStore } from '../../stores/map'
import { loadBlob } from '../../lib/db'
import { renderMap, type MapLayers } from '../../lib/map/render'
import { cellKey, gridDistance, rangeBand } from '../../lib/map/gridMath'
import { exportMapJSON, exportMapPNG } from '../../lib/map/exportMap'
import MapToolbar from './MapToolbar.vue'
import { useLanStore } from '../../stores/lan'

const props = withDefaults(defineProps<{ readonly?: boolean }>(), { readonly: false })
const map = useMapStore()
const lan = useLanStore()

function syncMap(action: string, payload: Record<string, unknown>) {
  if (lan.mode === 'client') lan.sendOp(action, payload)
}
const host = ref<HTMLDivElement | null>(null)
const status = ref('选择工具后点击地图；拖动棋子可调整位置，滚轮缩放。')
const hoverCell = ref('')
const measureFrom = ref<{ x: number; y: number } | null>(null)
const stage = ref<Konva.Stage | null>(null)
const image = ref<HTMLImageElement | null>(null)
const layers: MapLayers = {
  grid: new Konva.Layer(),
  scene: new Konva.Layer(),
  overlay: new Konva.Layer(),
}
let observer: ResizeObserver | null = null

function redraw() {
  if (!stage.value) return
  renderMap({ stage: stage.value, layers, state: map.state, readonly: props.readonly, image: image.value, hoverCell: hoverCell.value })
}

function pointerCell(): { x: number; y: number; key: string } | null {
  if (!stage.value) return null
  const pointer = stage.value.getPointerPosition()
  if (!pointer) return null
  const x = pointer.x / stage.value.scaleX()
  const y = pointer.y / stage.value.scaleY()
  if (map.state.mode === 'image') return { x, y, key: `${Math.round(x / 64)}:${Math.round(y / 64)}` }
  const gx = Math.floor(x / map.state.grid.cellSize)
  const gy = Math.floor(y / map.state.grid.cellSize)
  if (gx < 0 || gy < 0 || gx >= map.state.grid.cols || gy >= map.state.grid.rows) return null
  return { x: gx, y: gy, key: cellKey(gx, gy) }
}

function handleClick(event: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
  if (props.readonly) return
  const targetName = event.target.name()
  if (targetName.startsWith('token-')) return
  const cell = pointerCell()
  if (!cell) return

  const tool = map.state.activeTool
  if (tool === 'token') {
    const payload = { x: cell.x, y: cell.y, label: '新单位', color: '#F7FF4A', kind: 'npc', hp: 20, maxHp: 20, visibleToPlayers: true }
    map.addToken(payload)
    syncMap('map.addToken', payload)
    status.value = '已放置棋子，可在右侧检查器中修改。'
  } else if (tool === 'marker') {
    const payload = { x: cell.x, y: cell.y, label: '新标记', kind: 'note', visibleToPlayers: true }
    map.addMarker(payload)
    syncMap('map.addMarker', payload)
    status.value = '已放置标记。'
  } else if (tool === 'line') {
    if (!measureFrom.value) {
      measureFrom.value = { x: cell.x, y: cell.y }
      status.value = '已选择起点，点击另一点完成连线。'
    } else {
      const size = map.state.grid.cellSize
      const from = measureFrom.value
      const payload = {
        points: [from.x * size + size / 2, from.y * size + size / 2, cell.x * size + size / 2, cell.y * size + size / 2],
        color: '#00F0FF',
        visibleToPlayers: true,
      }
      map.addLine(payload)
      syncMap('map.addLine', payload)
      measureFrom.value = null
      status.value = '连线已绘制。'
    }
  } else if (tool === 'measure') {
    if (!measureFrom.value) {
      measureFrom.value = { x: cell.x, y: cell.y }
      status.value = '已选择测量起点。'
    } else {
      const distance = gridDistance(measureFrom.value, cell)
      status.value = `距离 ${distance} 格 · ${rangeBand(distance, map.state.mode)} · 约 ${distance * 2} 米`
      measureFrom.value = null
    }
  } else if (tool === 'fog') {
    map.toggleFog(cell.key)
    syncMap('map.toggleFog', { cell: cell.key })
    status.value = '迷雾状态已更新。'
  } else if (tool === 'erase') {
    const before = map.state.tokens.length + map.state.markers.length
    const tokenId = map.state.tokens.find((token) => cellKey(token.x, token.y) === cell.key)?.id
    const markerId = map.state.markers.find((marker) => cellKey(marker.x, marker.y) === cell.key)?.id
    if (tokenId) {
      map.removeToken(tokenId)
      syncMap('map.removeToken', { id: tokenId })
    }
    if (markerId) {
      map.removeMarker(markerId)
      syncMap('map.removeMarker', { id: markerId })
    }
    status.value = before === map.state.tokens.length + map.state.markers.length ? '此处没有可删除的图元。' : '已删除该位置的图元。'
  }
}

function handleWheel(event: Konva.KonvaEventObject<WheelEvent>) {
  if (!stage.value) return
  event.evt.preventDefault()
  const oldScale = stage.value.scaleX()
  const pointer = stage.value.getPointerPosition()
  if (!pointer) return
  const direction = event.evt.deltaY > 0 ? -1 : 1
  const scale = Math.min(2.5, Math.max(0.5, oldScale * (direction > 0 ? 1.1 : 0.9)))
  const center = { x: pointer.x / oldScale - stage.value.x() / oldScale, y: pointer.y / oldScale - stage.value.y() / oldScale }
  stage.value.scale({ x: scale, y: scale })
  stage.value.position({ x: -center.x * scale + pointer.x, y: -center.y * scale + pointer.y })
  map.setZoom(scale)
}

async function loadImage() {
  if (!map.state.image) {
    image.value = null
    redraw()
    return
  }
  const blob = await loadBlob(map.state.image.blobKey)
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const element = new window.Image()
  element.onload = () => {
    image.value = element
    redraw()
    URL.revokeObjectURL(url)
  }
  element.src = url
}

onMounted(() => {
  if (!host.value) return
  const width = host.value.clientWidth || 900
  const height = host.value.clientHeight || 560
  stage.value = new Konva.Stage({ container: host.value, width, height, draggable: !props.readonly })
  stage.value.add(layers.grid)
  stage.value.add(layers.scene)
  stage.value.add(layers.overlay)
  stage.value.on('click tap', handleClick)
  stage.value.on('wheel', handleWheel)
  stage.value.on('mousemove touchmove', () => {
    const cell = pointerCell()
    hoverCell.value = cell?.key || ''
    redraw()
  })
  stage.value.on('dragend', (event) => {
    const name = event.target.name()
    if (!name.startsWith('token-')) return
    const id = name.replace('token-', '')
    const node = event.target as Konva.Group
    if (map.state.mode === 'grid') {
      const size = map.state.grid.cellSize
      const payload = { x: Math.round(node.x() / size - 0.5), y: Math.round(node.y() / size - 0.5) }
      map.updateToken(id, payload)
      syncMap('map.updateToken', { id, ...payload })
    } else {
      const payload = { x: Math.round(node.x()), y: Math.round(node.y()) }
      map.updateToken(id, payload)
      syncMap('map.updateToken', { id, ...payload })
    }
  })
  observer = new ResizeObserver(() => {
    if (!stage.value || !host.value) return
    stage.value.size({ width: host.value.clientWidth, height: host.value.clientHeight })
    redraw()
  })
  observer.observe(host.value)
  loadImage()
  redraw()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  stage.value?.destroy()
  stage.value = null
})

watch(() => map.state, redraw, { deep: true })
watch(() => map.state.image?.blobKey, loadImage)
</script>

<template>
  <div class="space-y-3">
    <MapToolbar
      :readonly="readonly"
      :mode="map.state.mode"
      :tool="map.state.activeTool"
      :zoom="map.state.zoom"
      @update:tool="map.setTool"
      @update:mode="map.setMode"
      @export-png="exportMapPNG(stage)"
      @export-json="exportMapJSON(map.state)"
    />
    <div
      ref="host"
      class="h-[52vh] min-h-[380px] w-full overflow-hidden rounded-2xl border border-cyan/20 bg-void shadow-neon"
    />
    <p class="rounded-lg border border-white/5 bg-white/5 px-3 py-2 font-mono text-[10px] text-muted">{{ status }}</p>
  </div>
</template>
