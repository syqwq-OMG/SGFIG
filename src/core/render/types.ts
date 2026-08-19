export interface RenderOptions {
  pixelWidth: number
  pixelHeight: number
  showCoordinates: boolean
  coordinateSystem: 'english' | 'chinese'
  coordinateEdges: 'all' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  coordinateFontScale: number
  coordinateFontWeight: 400 | 500 | 600 | 700
  moveNumberMode: 'none' | 'last' | 'all'
  showLastMoveMarker: boolean
  boardThemeId: string
  stoneThemeId: string
  marginRatio: number
  naturalStonePlacement: boolean
  moveNumberScale: number
}
