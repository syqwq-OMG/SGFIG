import {GIFEncoder, applyPalette, quantize} from 'gifenc'
import type {PositionSnapshot} from '../game/types'
import {renderBoard} from '../render/renderBoard'
import {boardMarginRatio} from '../render/geometry'
import {buildFramePlan} from './buildFramePlan'
import type {GifExportOptions} from './types'

export interface ExportControl {signal?: AbortSignal; onProgress?: (current: number, total: number) => void}

export async function exportGif(snapshots: PositionSnapshot[], options: GifExportOptions, control: ExportControl = {}): Promise<Blob> {
  const canvas = document.createElement('canvas'), size = options.outputSize
  canvas.width = size; canvas.height = size
  const ctx = canvas.getContext('2d', {willReadFrequently: true})
  if (!ctx) throw new Error('浏览器无法创建 Canvas。')
  const gif = GIFEncoder(), plan = buildFramePlan(snapshots.length, options.frameDelayMs, options.firstFrameDelayMs, options.finalFrameDelayMs)
  if (!plan.length) throw new Error('没有可导出的局面。')

  // Derive one stable palette from a smaller representative final position.
  // Reusing it avoids expensive per-frame quantization and prevents gradients
  // or antialiased text from changing colour between frames.
  const sample = document.createElement('canvas'), sampleSize = Math.min(256, size)
  sample.width = sampleSize; sample.height = sampleSize
  const sampleContext = sample.getContext('2d', {willReadFrequently: true})
  if (!sampleContext) throw new Error('浏览器无法创建取样 Canvas。')
  renderBoard(sampleContext, snapshots.at(-1)!, {...options, pixelWidth: sampleSize, pixelHeight: sampleSize, marginRatio: boardMarginRatio(options.showCoordinates, options.coordinateSystem)})
  const palette = quantize(sampleContext.getImageData(0, 0, sampleSize, sampleSize).data, 256, {format: 'rgb565'})
  for (let i = 0; i < plan.length; i++) {
    if (control.signal?.aborted) throw new DOMException('导出已取消', 'AbortError')
    const item = plan[i]
    renderBoard(ctx, snapshots[item.snapshotIndex], {...options, pixelWidth: size, pixelHeight: size, marginRatio: boardMarginRatio(options.showCoordinates, options.coordinateSystem)})
    const rgba = ctx.getImageData(0, 0, size, size).data
    const index = applyPalette(rgba, palette, 'rgb565')
    gif.writeFrame(index, size, size, {palette, delay: item.delayMs, repeat: options.loop ? 0 : -1})
    control.onProgress?.(i + 1, plan.length)
    if (i % 2 === 1) await new Promise<void>(resolve => setTimeout(resolve, 0))
  }
  gif.finish()
  return new Blob([gif.bytes()], {type: 'image/gif'})
}
