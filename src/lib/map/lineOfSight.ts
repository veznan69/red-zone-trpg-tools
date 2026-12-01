import type { MapMarker } from '../../types/map'
import { cellKey } from './gridMath'

export function hasCover(coverCell: string, markers: MapMarker[], fullOnly = false): boolean {
  return markers.some(
    (marker) =>
      cellKey(marker.x, marker.y) === coverCell &&
      (fullOnly ? marker.kind === 'cover-full' : marker.kind === 'cover-full' || marker.kind === 'cover-half'),
  )
}

export function lineCells(from: { x: number; y: number }, to: { x: number; y: number }): string[] {
  const cells: string[] = []
  let x = from.x
  let y = from.y
  const dx = Math.abs(to.x - x)
  const dy = Math.abs(to.y - y)
  const sx = x < to.x ? 1 : -1
  const sy = y < to.y ? 1 : -1
  let err = dx - dy

  while (true) {
    cells.push(cellKey(x, y))
    if (x === to.x && y === to.y) break
    const e2 = 2 * err
    if (e2 > -dy) {
      err -= dy
      x += sx
    }
    if (e2 < dx) {
      err += dx
      y += sy
    }
  }
  return cells
}

export function blockedByCover(from: { x: number; y: number }, to: { x: number; y: number }, markers: MapMarker[]): boolean {
  const cells = lineCells(from, to).slice(1, -1)
  return cells.some((cell) => hasCover(cell, markers, true))
}
