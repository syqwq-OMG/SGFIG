import type {NormalizedGame, StoneColor, Vertex} from '../sgf/types'
import type {PositionSnapshot} from './types'

const EMPTY = 0, BLACK = 1, WHITE = -1
const code = (color: StoneColor) => color === 'black' ? BLACK : WHITE
const clone = <T>(rows: T[][]) => rows.map(row => [...row])

function neighbors({x, y}: Vertex, width: number, height: number): Vertex[] {
  return [{x: x - 1, y}, {x: x + 1, y}, {x, y: y - 1}, {x, y: y + 1}]
    .filter(point => point.x >= 0 && point.y >= 0 && point.x < width && point.y < height)
}

function groupAt(board: number[][], start: Vertex): {stones: Vertex[]; liberties: number} {
  const target = board[start.y][start.x], seen = new Set<string>(), stones: Vertex[] = [], libertySet = new Set<string>()
  const stack = [start]
  while (stack.length) {
    const point = stack.pop()!, key = `${point.x},${point.y}`
    if (seen.has(key)) continue
    seen.add(key); stones.push(point)
    for (const next of neighbors(point, board[0].length, board.length)) {
      if (board[next.y][next.x] === EMPTY) libertySet.add(`${next.x},${next.y}`)
      else if (board[next.y][next.x] === target && !seen.has(`${next.x},${next.y}`)) stack.push(next)
    }
  }
  return {stones, liberties: libertySet.size}
}

export function buildSnapshots(game: NormalizedGame, nodeIds: string[]): PositionSnapshot[] {
  const {boardWidth: width, boardHeight: height} = game.metadata
  let board = Array.from({length: height}, () => Array<number>(width).fill(EMPTY))
  let labels = Array.from({length: height}, () => Array<number | null>(width).fill(null))
  let moveNumber = 0, lastMove: PositionSnapshot['lastMove'] = null
  const captures = {black: 0, white: 0}, snapshots: PositionSnapshot[] = []
  for (const nodeId of nodeIds) {
    const node = game.nodes[nodeId]
    let changed = false
    for (const point of node.setup.addEmpty) { board[point.y][point.x] = EMPTY; labels[point.y][point.x] = null; changed = true }
    for (const point of node.setup.addBlack) { board[point.y][point.x] = BLACK; labels[point.y][point.x] = null; changed = true }
    for (const point of node.setup.addWhite) { board[point.y][point.x] = WHITE; labels[point.y][point.x] = null; changed = true }
    // A root move still needs a preceding initial GIF/viewer frame; root setup
    // stones belong to that initial position.
    if (snapshots.length === 0 && node.move) {
      snapshots.push({index: 0, nodeId, moveNumber: 0, board: clone(board), moveAtVertex: clone(labels), lastMove: null, captures: {...captures}})
      changed = false
    }
    if (node.move) {
      moveNumber++
      lastMove = {...node.move, moveNumber}
      changed = true
      if (node.move.vertex) {
        const point = node.move.vertex, stone = code(node.move.color)
        board[point.y][point.x] = stone; labels[point.y][point.x] = moveNumber
        const visited = new Set<string>()
        for (const adjacent of neighbors(point, width, height)) {
          const key = `${adjacent.x},${adjacent.y}`
          if (board[adjacent.y][adjacent.x] !== -stone || visited.has(key)) continue
          const group = groupAt(board, adjacent)
          group.stones.forEach(item => visited.add(`${item.x},${item.y}`))
          if (group.liberties === 0) {
            for (const captured of group.stones) { board[captured.y][captured.x] = EMPTY; labels[captured.y][captured.x] = null }
            captures[node.move.color] += group.stones.length
          }
        }
      }
    }
    if (changed || snapshots.length === 0) snapshots.push({index: snapshots.length, nodeId, moveNumber, board: clone(board), moveAtVertex: clone(labels), lastMove, captures: {...captures}})
  }
  return snapshots
}
