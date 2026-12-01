import type { GridConfig, MapMode } from '../../types/map'

export function cellKey(x: number, y: number): string {
  return `${x}:${y}`
}

export function parseCell(key: string): { x: number; y: number } {
  const [x, y] = key.split(':').map(Number)
  return { x, y }
}

export function gridDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))
}

export function moveCells(speed: number): number {
  return speed
}

export function rangeBand(distance: number, mode: MapMode): string {
  if (mode === 'image') return `${distance} 格`
  if (distance <= 1) return '近身'
  if (distance <= 3) return '近距离'
  if (distance <= 6) return '中距离'
  if (distance <= 12) return '远距离'
  return '极远距离'
}

export function inBounds(x: number, y: number, grid: GridConfig): boolean {
  return x >= 0 && y >= 0 && x < grid.cols && y < grid.rows
}
