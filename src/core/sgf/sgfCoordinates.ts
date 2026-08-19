import type {Vertex} from './types'

// SGF coordinates are zero-based from the top-left; display labels are separate.
export function parseSgfVertex(value: string, width: number, height: number): Vertex | null {
  if (value === '') return null
  if (!/^[a-zA-Z]{2}$/.test(value)) throw new Error(`无效坐标“${value}”`)
  const x = value.toLowerCase().charCodeAt(0) - 97
  const y = value.toLowerCase().charCodeAt(1) - 97
  if (x < 0 || y < 0 || x >= width || y >= height) throw new Error(`坐标“${value}”超出棋盘`)
  return {x, y}
}

export function displayColumn(x: number): string {
  return String.fromCharCode(65 + x + (x >= 8 ? 1 : 0))
}

export function displayCoordinate(vertex: Vertex, height: number): string {
  return `${displayColumn(vertex.x)}${height - vertex.y}`
}

export function displayChineseNumber(value: number): string {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
  if (value <= 10) return digits[value] ?? String(value)
  if (value < 20) return `十${digits[value - 10]}`
  return String(value)
}
