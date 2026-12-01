import type { CheckInput, CheckResult } from '../types/rules'

export function rollDie(sides = 10): number {
  return Math.floor(Math.random() * sides) + 1
}

export function rollDice(count: number, sides: number, modifier = 0): number[] {
  return Array.from({ length: count }, () => rollDie(sides) + (count === 1 ? modifier : 0))
}

export function resolveCheck(input: CheckInput): CheckResult {
  const die = input.die
  const supplemental = input.supplemental ? 1 : 0
  const extraTime = input.extraTime ? 1 : 0
  const luck = input.luckSpent ?? 0
  let bonus = supplemental + extraTime + luck
  const explanation: string[] = [`基础：属性 ${input.attribute} + 技能 ${input.skill} + 1d10（${die}）`]

  let criticalSuccess = false
  let criticalFailure = false

  if (die === 10) {
    criticalSuccess = true
    const second = input.reroll ?? rollDie(10)
    bonus += second
    explanation.push(`大成功：追加 1d10（${second}），加至总结果`)
  } else if (die === 1) {
    criticalFailure = true
    const second = input.reroll ?? rollDie(10)
    bonus -= second
    explanation.push(`大失败：追加 1d10（${second}），从总结果中扣除`)
  }

  if (luck > 0) explanation.push(`幸运消耗 ${luck} 点：+${luck}`)
  if (supplemental) explanation.push('补充技能检定：+1')
  if (extraTime) explanation.push('花费额外 4 倍时间：+1')

  const base = input.attribute + input.skill
  const total = base + die + bonus
  const target = input.dv ?? input.opponentTotal ?? null
  const success = target === null ? null : total > target
  const margin = target === null ? null : total - target

  if (target !== null) {
    explanation.push(success ? `超过目标 ${target}，检定成功（差 ${margin}）` : `未超过目标 ${target}，检定失败（差 ${margin}）`)
  }

  return {
    total,
    base,
    die,
    bonus,
    target,
    success,
    criticalSuccess,
    criticalFailure,
    margin,
    explanation,
  }
}
