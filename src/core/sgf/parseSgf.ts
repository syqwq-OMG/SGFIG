import {parse} from '@sabaki/sgf'
import {parseSgfVertex} from './sgfCoordinates'
import type {GameMetadata, NormalizedGame, NormalizedNode, StoneColor, Vertex} from './types'

interface SabakiNode {
  id?: string | number
  data?: Record<string, string[]>
  children?: SabakiNode[]
}

const value = (data: Record<string, string[]>, key: string) => data[key]?.[0]

function boardSize(raw?: string): [number, number] {
  const parts = (raw ?? '19').split(':').map(Number)
  const width = parts[0]
  const height = parts[1] ?? width
  if (![9, 13, 19].includes(width) || ![9, 13, 19].includes(height)) {
    throw new Error(`当前棋盘尺寸暂不支持：${width} × ${height}。`)
  }
  return [width, height]
}

function expandPoint(raw: string, width: number, height: number): Vertex[] {
  const [from, to] = raw.split(':')
  const first = parseSgfVertex(from, width, height)
  if (!first) throw new Error('摆子属性不能使用停着坐标')
  if (!to) return [first]
  const last = parseSgfVertex(to, width, height)
  if (!last) throw new Error('无效的摆子范围')
  const points: Vertex[] = []
  for (let y = Math.min(first.y, last.y); y <= Math.max(first.y, last.y); y++) {
    for (let x = Math.min(first.x, last.x); x <= Math.max(first.x, last.x); x++) points.push({x, y})
  }
  return points
}

function metadata(data: Record<string, string[]>): GameMetadata {
  const [boardWidth, boardHeight] = boardSize(value(data, 'SZ'))
  return {
    boardWidth, boardHeight,
    blackName: value(data, 'PB'), whiteName: value(data, 'PW'),
    blackRank: value(data, 'BR'), whiteRank: value(data, 'WR'),
    result: value(data, 'RE'), komi: value(data, 'KM'), handicap: value(data, 'HA'),
    rules: value(data, 'RU'), event: value(data, 'EV'), date: value(data, 'DT'), gameName: value(data, 'GN'),
  }
}

export function parseSgfCollection(contents: string): NormalizedGame[] {
  let trees: SabakiNode[]
  try { trees = parse(contents) as SabakiNode[] } catch { throw new Error('无法解析这个 SGF 文件。请确认文件格式是否完整。') }
  if (!trees.length) throw new Error('SGF 集合为空。')
  return trees.map((tree, gameIndex) => {
    const rootData = tree.data ?? {}
    if ((value(rootData, 'GM') ?? '1') !== '1') throw new Error('当前文件不是围棋 GM[1] 棋谱。')
    const gameMetadata = metadata(rootData)
    const nodes: Record<string, NormalizedNode> = {}
    const warnings: string[] = []
    let serial = 0
    const visit = (raw: SabakiNode, parentId: string | null): string => {
      const id = String(raw.id ?? `g${gameIndex}-n${serial++}`)
      const data = raw.data ?? {}
      let move: NormalizedNode['move'] = null
      try {
        const color: StoneColor | null = data.B ? 'black' : data.W ? 'white' : null
        if (color) move = {color, vertex: parseSgfVertex(value(data, color === 'black' ? 'B' : 'W') ?? '', gameMetadata.boardWidth, gameMetadata.boardHeight), nodeId: id}
        const points = (key: string) => (data[key] ?? []).flatMap(rawPoint => expandPoint(rawPoint, gameMetadata.boardWidth, gameMetadata.boardHeight))
        nodes[id] = {
          id, parentId, children: [], move,
          setup: {addBlack: points('AB'), addWhite: points('AW'), addEmpty: points('AE')},
          playerToMove: value(data, 'PL') === 'B' ? 'black' : value(data, 'PL') === 'W' ? 'white' : undefined,
          comment: value(data, 'C'),
        }
      } catch (error) {
        warnings.push(`节点 ${id}：${error instanceof Error ? error.message : '无法处理'}`)
        nodes[id] = {id, parentId, children: [], move: null, setup: {addBlack: [], addWhite: [], addEmpty: []}}
      }
      nodes[id].children = (raw.children ?? []).map(child => visit(child, id))
      return id
    }
    const rootId = visit(tree, null)
    return {id: `game-${gameIndex}`, rootId, nodes, metadata: gameMetadata, warningMessages: warnings}
  })
}
