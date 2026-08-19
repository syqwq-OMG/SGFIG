import type {GifFramePlanItem} from './types'

export function buildFramePlan(snapshotCount: number, frameDelayMs: number, firstFrameDelayMs: number, finalFrameDelayMs: number): GifFramePlanItem[] {
  if (snapshotCount <= 0) return []
  return Array.from({length: snapshotCount}, (_, snapshotIndex) => ({
    snapshotIndex,
    delayMs: snapshotIndex === snapshotCount - 1 ? finalFrameDelayMs : snapshotIndex === 0 ? firstFrameDelayMs : frameDelayMs,
  }))
}
