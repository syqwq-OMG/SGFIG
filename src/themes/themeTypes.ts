export interface BoardTheme {
  id: string
  name: string
  renderBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void
  gridColor: string
  starPointColor: string
  coordinateColor: string
}

export interface StoneTheme {
  id: string
  name: string
  renderStone(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: 1 | -1): void
}
