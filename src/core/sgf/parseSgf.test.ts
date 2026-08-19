import {describe, expect, it} from 'vitest'
import {parseSgfCollection} from './parseSgf'

describe('SGF normalization', () => {
  it.each([9, 13, 19])('reads a %i×%i board', size => {
    const game = parseSgfCollection(`(;GM[1]FF[4]SZ[${size}])`)[0]
    expect(game.metadata.boardWidth).toBe(size)
    expect(game.metadata.boardHeight).toBe(size)
  })

  it('reads metadata and multiple game trees', () => {
    const games = parseSgfCollection('(;GM[1]SZ[9]PB[Alpha]PW[Beta]KM[6.5]RE[W+2.5])(;GM[1]SZ[13]PB[Gamma])')
    expect(games).toHaveLength(2)
    expect(games[0].metadata).toMatchObject({blackName: 'Alpha', whiteName: 'Beta', komi: '6.5', result: 'W+2.5'})
    expect(games[1].metadata.boardWidth).toBe(13)
  })

  it('preserves variations and comments in normalized nodes', () => {
    const game = parseSgfCollection('(;GM[1]SZ[9]C[root];B[dd](;W[ee])(;W[ff]))')[0]
    expect(game.nodes[game.rootId].comment).toBe('root')
    expect(Object.values(game.nodes).some(node => node.children.length === 2)).toBe(true)
  })

  it('rejects unsupported games and board sizes with readable errors', () => {
    expect(() => parseSgfCollection('(;GM[2]SZ[8])')).toThrow('不是围棋')
    expect(() => parseSgfCollection('(;GM[1]SZ[11])')).toThrow('11 × 11')
  })
})
