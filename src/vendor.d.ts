declare module '@sabaki/sgf' {
  export interface SgfNode {
    id?: string | number
    data?: Record<string, string[]>
    children?: SgfNode[]
  }
  export function parse(contents: string): SgfNode[]
}

declare module 'gifenc' {
  export type Palette = number[][]
  export interface Encoder {
    writeFrame(index: Uint8Array, width: number, height: number, options: {palette: Palette; delay?: number; repeat?: number}): void
    finish(): void
    bytes(): Uint8Array
  }
  export function GIFEncoder(): Encoder
  export function quantize(rgba: Uint8Array | Uint8ClampedArray, maxColors: number, options?: {format?: 'rgb565' | 'rgb444' | 'rgba4444'; oneBitAlpha?: boolean}): Palette
  export function applyPalette(rgba: Uint8Array | Uint8ClampedArray, palette: Palette, format?: 'rgb565' | 'rgb444' | 'rgba4444'): Uint8Array
}
