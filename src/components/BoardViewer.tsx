import {useEffect, useRef} from 'react'
import type {PositionSnapshot} from '../core/game/types'
import {renderBoard} from '../core/render/renderBoard'
import type {RenderOptions} from '../core/render/types'

export function BoardViewer({snapshot, options}: {snapshot: PositionSnapshot; options: Omit<RenderOptions, 'pixelWidth' | 'pixelHeight'>}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const cssSize = Math.max(280, Math.floor(canvas.getBoundingClientRect().width)), dpr = window.devicePixelRatio || 1
    canvas.width = cssSize * dpr; canvas.height = cssSize * dpr
    renderBoard(canvas.getContext('2d')!, snapshot, {...options, pixelWidth: canvas.width, pixelHeight: canvas.height})
  }, [snapshot, options])
  return <canvas ref={ref} className="board-canvas" aria-label={`围棋棋盘，第 ${snapshot.moveNumber} 手`} />
}
