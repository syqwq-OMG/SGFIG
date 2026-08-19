import type {MoveRecord} from '../sgf/types'

export interface PositionSnapshot {
  index: number
  nodeId: string
  moveNumber: number
  board: number[][]
  moveAtVertex: Array<Array<number | null>>
  lastMove: MoveRecord | null
  captures: {black: number; white: number}
}

export interface SelectedPath {
  nodeIds: string[]
  branchChoices: Record<string, number>
}
