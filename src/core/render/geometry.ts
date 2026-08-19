export interface BoardGeometry {left: number; top: number; right: number; bottom: number; cell: number}

export function getBoardGeometry(pixelWidth: number, pixelHeight: number, boardWidth: number, boardHeight: number, marginRatio: number): BoardGeometry {
  const margin = Math.min(pixelWidth, pixelHeight) * marginRatio
  const cell = Math.min((pixelWidth - margin * 2) / Math.max(1, boardWidth - 1), (pixelHeight - margin * 2) / Math.max(1, boardHeight - 1))
  const gridWidth = cell * (boardWidth - 1), gridHeight = cell * (boardHeight - 1)
  const left = (pixelWidth - gridWidth) / 2, top = (pixelHeight - gridHeight) / 2
  return {left, top, right: left + gridWidth, bottom: top + gridHeight, cell}
}

export function boardMarginRatio(showCoordinates: boolean, coordinateSystem: 'english' | 'chinese'): number {
  if (!showCoordinates) return .055
  return coordinateSystem === 'chinese' ? .135 : .115
}

export function starPoints(width: number, height: number): Array<{x: number; y: number}> {
  if (width !== height) return []
  if (width === 9) return [{x: 2, y: 2}, {x: 6, y: 2}, {x: 4, y: 4}, {x: 2, y: 6}, {x: 6, y: 6}]
  if (width === 13) return [{x: 3, y: 3}, {x: 9, y: 3}, {x: 6, y: 6}, {x: 3, y: 9}, {x: 9, y: 9}]
  const axes = [3, 9, 15]
  return axes.flatMap(y => axes.map(x => ({x, y})))
}

// Stable pseudo-random offset: natural-looking placement without flicker
// between preview redraws or exported GIF frames.
export function stoneOffset(x: number, y: number, color: number, moveNumber: number | null, cell: number): {x: number; y: number} {
  let seed = ((x + 1) * 73856093) ^ ((y + 1) * 19349663) ^ ((color + 2) * 83492791) ^ ((moveNumber ?? 0) * 2654435761)
  seed >>>= 0
  const first = ((seed & 0xffff) / 0xffff) * 2 - 1
  seed = Math.imul(seed ^ (seed >>> 16), 2246822519) >>> 0
  const second = ((seed & 0xffff) / 0xffff) * 2 - 1
  // Stone diameter is .92 cell. Keeping each axis within .03 cell means two
  // adjacent stones remain at least .94 cell apart, so they cannot overlap.
  return {x: first * cell * .03, y: second * cell * .03}
}
