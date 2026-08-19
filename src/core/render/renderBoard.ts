import type {PositionSnapshot} from '../game/types'
import {displayChineseNumber, displayColumn} from '../sgf/sgfCoordinates'
import {getBoardTheme} from '../../themes/boardThemes'
import {getStoneTheme} from '../../themes/stoneThemes'
import {getBoardGeometry, starPoints, stoneOffset} from './geometry'
import type {RenderOptions} from './types'

export function renderBoard(ctx: CanvasRenderingContext2D, snapshot: PositionSnapshot, options: RenderOptions): void {
  const width = snapshot.board[0].length, height = snapshot.board.length
  const boardTheme = getBoardTheme(options.boardThemeId), stoneTheme = getStoneTheme(options.stoneThemeId)
  const geo = getBoardGeometry(options.pixelWidth, options.pixelHeight, width, height, options.marginRatio)
  boardTheme.renderBackground(ctx, options.pixelWidth, options.pixelHeight)
  ctx.save(); ctx.strokeStyle = boardTheme.gridColor; ctx.lineWidth = Math.max(1, geo.cell * .035)
  for (let x = 0; x < width; x++) { const px = geo.left + x * geo.cell; ctx.beginPath(); ctx.moveTo(px, geo.top); ctx.lineTo(px, geo.bottom); ctx.stroke() }
  for (let y = 0; y < height; y++) { const py = geo.top + y * geo.cell; ctx.beginPath(); ctx.moveTo(geo.left, py); ctx.lineTo(geo.right, py); ctx.stroke() }
  ctx.fillStyle = boardTheme.starPointColor
  for (const star of starPoints(width, height)) { ctx.beginPath(); ctx.arc(geo.left + star.x * geo.cell, geo.top + star.y * geo.cell, Math.max(2, geo.cell * .1), 0, Math.PI * 2); ctx.fill() }
  if (options.showCoordinates) {
    // Chinese-style coordinates use Arabic numerals for columns and Chinese
    // numerals for rows, matching the mixed-axis convention used on Chinese boards.
    const coordinateLabel = (value: number, isColumn: boolean) => options.coordinateSystem === 'chinese' ? isColumn ? String(value + 1) : displayChineseNumber(value + 1) : isColumn ? displayColumn(value) : String(height - value)
    const showTop = options.coordinateEdges === 'all' || options.coordinateEdges.startsWith('top')
    const showBottom = options.coordinateEdges === 'all' || options.coordinateEdges.startsWith('bottom')
    const showLeft = options.coordinateEdges === 'all' || options.coordinateEdges.endsWith('left')
    const showRight = options.coordinateEdges === 'all' || options.coordinateEdges.endsWith('right')
    ctx.fillStyle = boardTheme.coordinateColor; ctx.font = `${options.coordinateFontWeight} ${Math.max(9, geo.cell * (options.coordinateSystem === 'chinese' ? .25 : .27) * options.coordinateFontScale)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    for (let x = 0; x < width; x++) { const px = geo.left + x * geo.cell, label = coordinateLabel(x, true); if (showTop) ctx.fillText(label, px, geo.top - geo.cell * .78); if (showBottom) ctx.fillText(label, px, geo.bottom + geo.cell * .78) }
    for (let y = 0; y < height; y++) { const py = geo.top + y * geo.cell, label = coordinateLabel(y, false); if (showLeft) ctx.fillText(label, geo.left - geo.cell * (options.coordinateSystem === 'chinese' ? 1.05 : .78), py); if (showRight) ctx.fillText(label, geo.right + geo.cell * (options.coordinateSystem === 'chinese' ? 1.05 : .78), py) }
  }
  const radius = geo.cell * .46
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const value = snapshot.board[y][x]
    if (value !== 1 && value !== -1) continue
    const offset = options.naturalStonePlacement ? stoneOffset(x, y, value, snapshot.moveAtVertex[y][x], geo.cell) : {x: 0, y: 0}
    const px = geo.left + x * geo.cell + offset.x, py = geo.top + y * geo.cell + offset.y
    stoneTheme.renderStone(ctx, px, py, radius, value)
    const label = snapshot.moveAtVertex[y][x]
    const show = label != null && (options.moveNumberMode === 'all' || (options.moveNumberMode === 'last' && label === snapshot.moveNumber))
    if (show) { ctx.fillStyle = value === 1 ? '#fff' : '#111'; const scale = (label >= 100 ? .3 : label >= 10 ? .37 : .44) * options.moveNumberScale; ctx.font = `600 ${Math.max(8, geo.cell * scale)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(label), px, py + geo.cell * .02) }
  }
  if (options.showLastMoveMarker && snapshot.lastMove?.vertex) {
    const {x, y} = snapshot.lastMove.vertex
    const value = snapshot.board[y][x], offset = options.naturalStonePlacement ? stoneOffset(x, y, value, snapshot.moveAtVertex[y][x], geo.cell) : {x: 0, y: 0}
    const px = geo.left + x * geo.cell + offset.x, py = geo.top + y * geo.cell + offset.y
    ctx.beginPath(); ctx.arc(px, py, radius * .58, 0, Math.PI * 2); ctx.strokeStyle = snapshot.lastMove.color === 'black' ? '#fff' : '#111'; ctx.lineWidth = Math.max(1.5, geo.cell * .07); ctx.stroke()
  }
  ctx.restore()
}
