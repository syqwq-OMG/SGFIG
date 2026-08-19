import type {GameMetadata} from '../core/sgf/types'

const clean = (part: string) => part.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')

export function gifFilename(metadata: GameMetadata, moves: number): string {
  if (!metadata.blackName || !metadata.whiteName) return `go-game-${moves}moves.gif`
  const names = `${clean(metadata.blackName)}-vs-${clean(metadata.whiteName)}`
  const date = metadata.date ? `-${clean(metadata.date)}` : ''
  return `${names}${date}-${moves}moves.gif`
}
