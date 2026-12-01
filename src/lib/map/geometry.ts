export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function lineLength(points: number[]): number {
  let total = 0
  for (let i = 2; i < points.length; i += 2) {
    total += distance({ x: points[i - 2], y: points[i - 1] }, { x: points[i], y: points[i + 1] })
  }
  return total
}
