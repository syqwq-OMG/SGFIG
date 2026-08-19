import {describe, expect, it} from 'vitest'
import {boardMarginRatio, getBoardGeometry, starPoints, stoneOffset} from './geometry'

describe('board geometry', () => {
  it('centers intersections inside margins', () => {
    const result = getBoardGeometry(1000, 800, 19, 19, .1)
    expect(result.cell).toBeCloseTo(640 / 18); expect(result.top).toBeCloseTo(80); expect(result.left).toBeCloseTo(180)
  })
  it('provides standard star points', () => { expect(starPoints(19, 19)).toHaveLength(9); expect(starPoints(9, 9)).toContainEqual({x: 4, y: 4}) })
  it('creates small deterministic natural-placement offsets', () => {
    const first = stoneOffset(3, 4, 1, 42, 50), second = stoneOffset(3, 4, 1, 42, 50)
    expect(first).toEqual(second)
    expect(Math.abs(first.x)).toBeLessThanOrEqual(4.25); expect(Math.abs(first.y)).toBeLessThanOrEqual(4.25)
    expect(stoneOffset(4, 4, 1, 42, 50)).not.toEqual(first)
  })
  it('keeps naturally offset adjacent stones from overlapping', () => {
    const cell = 50, left = stoneOffset(3, 4, 1, 41, cell), right = stoneOffset(4, 4, -1, 42, cell)
    const distance = Math.hypot(cell + right.x - left.x, right.y - left.y)
    expect(distance).toBeGreaterThan(cell * .92)
  })
  it('reserves extra margin for coordinate labels', () => {
    expect(boardMarginRatio(true, 'english')).toBeGreaterThan(.09)
    expect(boardMarginRatio(true, 'chinese')).toBeGreaterThan(boardMarginRatio(true, 'english'))
    expect(boardMarginRatio(false, 'chinese')).toBe(.055)
  })
})
