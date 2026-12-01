import { describe, expect, it } from 'vitest'
import { CODEX_ENEMIES, ROLE_PRESETS, attributesForRow } from '../../src/data/cyberpunkCodex'
import { normalizeEnemy, normalizeRole } from '../../src/stores/codex'
import { ATTRIBUTE_KEYS } from '../../src/data/roleAttributeRows'

describe('赛博朋克红图鉴数据', () => {
  it('十个身份都有十组可核验属性模板', () => {
    expect(ROLE_PRESETS).toHaveLength(10)
    for (const role of ROLE_PRESETS) {
      expect(role.attributeRows).toHaveLength(10)
      expect(role.source?.kind).toBe('rulebook-preview')
      expect(role.source?.page).toBeTruthy()
      expect(attributesForRow(role.key, 1)).toEqual(role.attributes)
    }
  })

  it('属性模板按固定顺序映射', () => {
    expect(Object.keys(ROLE_PRESETS[0].attributes)).toEqual([...ATTRIBUTE_KEYS])
    expect(ROLE_PRESETS[0].attributes.int).toBe(7)
  })

  it('敌人模板来自规则书并标注页码', () => {
    expect(CODEX_ENEMIES.length).toBeGreaterThanOrEqual(10)
    expect(CODEX_ENEMIES.some((enemy) => enemy.name === '赛博精神病' && enemy.hp === 55)).toBe(true)
    for (const enemy of CODEX_ENEMIES) {
      expect(enemy.source?.kind).toBe('rulebook-preview')
      expect(enemy.source?.page).toBeTruthy()
    }
  })

  it('自定义数据规范化后标记为自定义来源', () => {
    expect(normalizeEnemy({ name: '测试敌人', hp: '12' })?.source?.kind).toBe('custom')
    expect(normalizeEnemy({ name: '' })).toBeNull()
    expect(normalizeRole({ key: 'custom', name: '自定义身份' })?.source?.kind).toBe('custom')
    expect(normalizeRole({ name: '缺少 key' })).toBeNull()
  })
})
