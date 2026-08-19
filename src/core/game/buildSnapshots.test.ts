import {describe, expect, it} from 'vitest'
import {parseSgfCollection} from '../sgf/parseSgf'
import {buildSnapshots} from './buildSnapshots'
import {selectVariationPath} from './selectVariationPath'

const snapshots = (sgf: string, choices = {}) => { const game = parseSgfCollection(sgf)[0]; return buildSnapshots(game, selectVariationPath(game, choices).nodeIds) }

describe('board reconstruction', () => {
  it('captures stones and clears their labels', () => {
    const final = snapshots('(;GM[1]SZ[9];B[ab];W[bb];B[ba];W[ee];B[cb];W[ff];B[bc])').at(-1)!
    expect(final.board[1][1]).toBe(0); expect(final.moveAtVertex[1][1]).toBeNull(); expect(final.captures.black).toBe(1)
  })
  it('applies setup, AE, and leaves setup stones unnumbered', () => {
    const final = snapshots('(;GM[1]SZ[9]AB[aa][bb]AW[cc];AE[bb]AB[dd];W[ee])').at(-1)!
    expect(final.board[0][0]).toBe(1); expect(final.moveAtVertex[0][0]).toBeNull(); expect(final.board[1][1]).toBe(0); expect(final.moveAtVertex[4][4]).toBe(1)
  })
  it('counts pass as a move without occupancy', () => {
    const result = snapshots('(;GM[1]SZ[9];B[dd];W[];B[ee])')
    expect(result.at(-1)?.moveNumber).toBe(3); expect(result[2].lastMove?.vertex).toBeNull()
  })
  it('selects alternate variations', () => {
    const game = parseSgfCollection('(;GM[1]SZ[9];B[dd](;W[ee])(;W[ff]))')[0]
    const branch = Object.values(game.nodes).find(node => node.children.length === 2)!
    const final = buildSnapshots(game, selectVariationPath(game, {[branch.id]: 1}).nodeIds).at(-1)!
    expect(final.board[5][5]).toBe(-1); expect(final.board[4][4]).toBe(0)
  })
  it('creates an initial frame when the root itself contains a move', () => {
    const result = snapshots('(;GM[1]SZ[9]B[dd];W[ee])')
    expect(result[0].moveNumber).toBe(0); expect(result[0].board[3][3]).toBe(0); expect(result.at(-1)?.moveNumber).toBe(2)
  })
  it('captures a connected multi-stone group and clears every label', () => {
    const final = snapshots('(;GM[1]SZ[9]AW[bb][bc]AB[ab][cb][ba][ac][bd];B[cc])').at(-1)!
    expect(final.board[1][1]).toBe(0); expect(final.board[2][1]).toBe(0)
    expect(final.moveAtVertex[1][1]).toBeNull(); expect(final.moveAtVertex[2][1]).toBeNull()
    expect(final.captures.black).toBe(2)
  })
  it('keeps handicap stones unnumbered and starts normal move numbering at one', () => {
    const result = snapshots('(;GM[1]SZ[9]HA[2]AB[cg][gc]PL[W];W[ee];B[ef]C[next])')
    expect(result[0].moveAtVertex[6][2]).toBeNull(); expect(result[0].moveAtVertex[6][6]).toBeNull()
    expect(result[1].moveAtVertex[4][4]).toBe(1); expect(result.at(-1)?.moveNumber).toBe(2)
  })
  it('does not create redundant snapshots for comment-only nodes', () => {
    const result = snapshots('(;GM[1]SZ[9];B[dd];C[analysis only];W[ee])')
    expect(result).toHaveLength(3); expect(result.at(-1)?.moveNumber).toBe(2)
  })
})
