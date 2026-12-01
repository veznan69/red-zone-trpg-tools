import { describe, expect, it } from 'vitest'
import { resolveCheck } from '../../src/lib/dice'

describe('赛博朋克红检定', () => {
  it('普通检定点数超过目标才算成功', () => {
    const result = resolveCheck({ attribute: 6, skill: 4, die: 4, dv: 13, reroll: 5 })
    expect(result.total).toBe(14)
    expect(result.success).toBe(true)
  })

  it('大成功追加一次掷骰并相加', () => {
    const result = resolveCheck({ attribute: 6, skill: 4, die: 10, dv: 17, reroll: 6 })
    expect(result.total).toBe(26)
    expect(result.criticalSuccess).toBe(true)
  })

  it('大失败追加一次掷骰并扣除', () => {
    const result = resolveCheck({ attribute: 6, skill: 4, die: 1, dv: 9, reroll: 5 })
    expect(result.total).toBe(6)
    expect(result.criticalFailure).toBe(true)
    expect(result.success).toBe(false)
  })

  it('幸运与额外时间提供加成', () => {
    const result = resolveCheck({ attribute: 6, skill: 4, die: 5, dv: 13, luckSpent: 1, extraTime: true, reroll: 3 })
    expect(result.total).toBe(17)
  })
})
