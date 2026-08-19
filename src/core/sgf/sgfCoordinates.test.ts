import {describe, expect, it} from 'vitest'
import {displayChineseNumber, displayCoordinate, parseSgfVertex} from './sgfCoordinates'

describe('SGF coordinates', () => {
  it('parses corners and pass', () => {
    expect(parseSgfVertex('aa', 19, 19)).toEqual({x: 0, y: 0})
    expect(parseSgfVertex('sa', 19, 19)).toEqual({x: 18, y: 0})
    expect(parseSgfVertex('as', 19, 19)).toEqual({x: 0, y: 18})
    expect(parseSgfVertex('', 19, 19)).toBeNull()
  })
  it('formats Go coordinates and skips I', () => {
    expect(displayCoordinate({x: 0, y: 18}, 19)).toBe('A1')
    expect(displayCoordinate({x: 18, y: 0}, 19)).toBe('T19')
    expect(displayCoordinate({x: 8, y: 9}, 19)).toBe('J10')
  })
  it('formats Chinese board labels through nineteen', () => {
    expect(displayChineseNumber(1)).toBe('一'); expect(displayChineseNumber(10)).toBe('十')
    expect(displayChineseNumber(11)).toBe('十一'); expect(displayChineseNumber(19)).toBe('十九')
  })
})
