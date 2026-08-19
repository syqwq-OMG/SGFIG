export type StoneColor = 'black' | 'white'

export interface Vertex {x: number; y: number}

export interface MoveRecord {
  moveNumber: number
  color: StoneColor
  vertex: Vertex | null
  nodeId: string | number
}

export interface SetupChange {
  addBlack: Vertex[]
  addWhite: Vertex[]
  addEmpty: Vertex[]
}

export interface GameMetadata {
  boardWidth: number
  boardHeight: number
  blackName?: string
  whiteName?: string
  blackRank?: string
  whiteRank?: string
  result?: string
  komi?: string
  handicap?: string
  rules?: string
  event?: string
  date?: string
  gameName?: string
}

export interface NormalizedNode {
  id: string
  parentId: string | null
  children: string[]
  move: Omit<MoveRecord, 'moveNumber'> | null
  setup: SetupChange
  playerToMove?: StoneColor
  comment?: string
}

export interface NormalizedGame {
  id: string
  rootId: string
  nodes: Record<string, NormalizedNode>
  metadata: GameMetadata
  warningMessages: string[]
}
