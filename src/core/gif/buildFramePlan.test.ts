import {describe, expect, it} from 'vitest'
import {buildFramePlan} from './buildFramePlan'
import {buildSnapshots} from '../game/buildSnapshots'
import {selectVariationPath} from '../game/selectVariationPath'
import {parseSgfCollection} from '../sgf/parseSgf'

describe('GIF frame plan', () => {
  it('uses first, normal and final delays', () => expect(buildFramePlan(4, 800, 1200, 2000)).toEqual([
    {snapshotIndex: 0, delayMs: 1200}, {snapshotIndex: 1, delayMs: 800}, {snapshotIndex: 2, delayMs: 800}, {snapshotIndex: 3, delayMs: 2000},
  ]))
  it('lets final delay win for a one-frame game', () => expect(buildFramePlan(1, 800, 1200, 2000)[0].delayMs).toBe(2000))
  it('plans the selected variation rather than combining branches', () => {
    const game = parseSgfCollection('(;GM[1]SZ[9];B[dd](;W[ee];B[ef])(;W[ff]))')[0]
    const branch = Object.values(game.nodes).find(node => node.children.length === 2)!
    const main = buildSnapshots(game, selectVariationPath(game).nodeIds)
    const alternate = buildSnapshots(game, selectVariationPath(game, {[branch.id]: 1}).nodeIds)
    expect(buildFramePlan(main.length, 800, 1200, 2000)).toHaveLength(4)
    expect(buildFramePlan(alternate.length, 800, 1200, 2000)).toHaveLength(3)
  })
})
