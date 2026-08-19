import type {NormalizedGame, NormalizedNode} from '../sgf/types'
import type {SelectedPath} from './types'

export function selectVariationPath(game: NormalizedGame, choices: Record<string, number> = {}): SelectedPath {
  const nodeIds: string[] = []
  let id: string | undefined = game.rootId
  while (id) {
    nodeIds.push(id)
    const node: NormalizedNode = game.nodes[id]
    const choice = Math.min(Math.max(choices[id] ?? 0, 0), Math.max(0, node.children.length - 1))
    id = node.children[choice]
  }
  return {nodeIds, branchChoices: {...choices}}
}

export function countVariations(game: NormalizedGame): number {
  return Object.values(game.nodes).reduce((sum, node) => sum + Math.max(0, node.children.length - 1), 0)
}
