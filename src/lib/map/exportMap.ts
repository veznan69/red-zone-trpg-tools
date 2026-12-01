import type Konva from 'konva'
import type { MapState } from '../../types/map'

function download(href: string, filename: string) {
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = filename
  anchor.click()
}

export function exportMapJSON(state: MapState, filename = 'map.json'): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  download(url, filename)
  URL.revokeObjectURL(url)
}

export function exportMapPNG(stage: Konva.Stage | null, filename = 'map.png'): void {
  if (!stage) return
  download(stage.toDataURL({ pixelRatio: 2 }), filename)
}
