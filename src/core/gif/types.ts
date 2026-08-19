import type {RenderOptions} from '../render/types'

export interface GifExportOptions extends Omit<RenderOptions, 'pixelWidth' | 'pixelHeight' | 'marginRatio'> {
  frameDelayMs: number
  firstFrameDelayMs: number
  finalFrameDelayMs: number
  outputSize: 512 | 768 | 1024 | 1280
  loop: boolean
  pathMode: 'main-line' | 'current-variation'
}

export interface GifFramePlanItem {snapshotIndex: number; delayMs: number}
