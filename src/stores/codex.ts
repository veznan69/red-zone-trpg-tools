import { defineStore } from 'pinia'
import type { CodexEnemy, CustomCodexBundle, RolePreset } from '../types/codex'
import { DEFAULT_SKILLS, DEFAULT_ATTRIBUTES } from '../data/cyberpunk-red'

const CODEX_KEY = 'red-zone-codex-custom-v1'

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback
}

function number(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function numericMap(value: unknown, fallback: Record<string, number>): Record<string, number> {
  const source = record(value)
  const result = { ...fallback }
  for (const [key, item] of Object.entries(source)) result[key] = number(item)
  return result
}

export function normalizeEnemy(input: unknown): CodexEnemy | null {
  const value = record(input)
  const name = text(value.name)
  if (!name) return null
  return {
    name,
    hp: Math.max(1, Math.round(number(value.hp, 20))),
    armor: text(value.armor, '未标注'),
    weapons: text(value.weapons, '未标注'),
    skills: text(value.skills, '未标注'),
    note: text(value.note),
    tier: text(value.tier, '自定义'),
    source: { kind: 'custom', note: '用户自定义敌人' },
  }
}

export function normalizeRole(input: unknown): RolePreset | null {
  const value = record(input)
  const key = text(value.key)
  const name = text(value.name)
  if (!key || !name) return null
  const rows = Array.isArray(value.attributeRows)
    ? value.attributeRows.slice(0, 10).map((row) => (Array.isArray(row) ? row.map((item) => number(item)) : []))
    : []
  const attributes = rows.length ? numericMap(rows[0], DEFAULT_ATTRIBUTES) : numericMap(value.attributes, DEFAULT_ATTRIBUTES)
  return {
    key,
    name,
    ability: text(value.ability, '自定义能力'),
    description: text(value.description),
    attributes,
    attributeRows: rows.length ? rows : [Object.values(attributes)],
    skills: numericMap(value.skills, DEFAULT_SKILLS),
    weapons: text(value.weapons, '未标注'),
    armor: text(value.armor, '未标注'),
    startingEb: Math.max(0, Math.round(number(value.startingEb, 500))),
    source: { kind: 'custom', note: '用户自定义身份模板' },
  }
}

function readBundle(): CustomCodexBundle {
  const raw = localStorage.getItem(CODEX_KEY)
  if (!raw) return { version: 1, customEnemies: [], customRoles: [] }
  try {
    const parsed = JSON.parse(raw) as Partial<CustomCodexBundle>
    return {
      version: 1,
      customEnemies: Array.isArray(parsed.customEnemies) ? parsed.customEnemies : [],
      customRoles: Array.isArray(parsed.customRoles) ? parsed.customRoles : [],
    }
  } catch (error) {
    console.error('自定义图鉴读取失败', error)
    return { version: 1, customEnemies: [], customRoles: [] }
  }
}

export const useCodexStore = defineStore('codex', {
  state: () => ({
    customEnemies: [] as CodexEnemy[],
    customRoles: [] as RolePreset[],
  }),
  actions: {
    initialize() {
      const bundle = readBundle()
      this.customEnemies = bundle.customEnemies
      this.customRoles = bundle.customRoles
    },
    persist() {
      localStorage.setItem(CODEX_KEY, JSON.stringify({ version: 1, customEnemies: this.customEnemies, customRoles: this.customRoles }))
    },
    addEnemy(input: unknown): boolean {
      const enemy = normalizeEnemy(input)
      if (!enemy) return false
      this.customEnemies = [...this.customEnemies.filter((item) => item.name !== enemy.name), enemy]
      this.persist()
      return true
    },
    removeEnemy(name: string) {
      this.customEnemies = this.customEnemies.filter((item) => item.name !== name)
      this.persist()
    },
    addRole(input: unknown): boolean {
      const role = normalizeRole(input)
      if (!role) return false
      this.customRoles = [...this.customRoles.filter((item) => item.key !== role.key), role]
      this.persist()
      return true
    },
    removeRole(key: string) {
      this.customRoles = this.customRoles.filter((item) => item.key !== key)
      this.persist()
    },
    importBundle(raw: string): number {
      const parsed = JSON.parse(raw) as Partial<CustomCodexBundle>
      const enemyInput = Array.isArray(parsed.customEnemies) ? parsed.customEnemies : []
      const roleInput = Array.isArray(parsed.customRoles) ? parsed.customRoles : []
      const enemies = enemyInput.map(normalizeEnemy).filter((item): item is CodexEnemy => Boolean(item))
      const roles = roleInput.map(normalizeRole).filter((item): item is RolePreset => Boolean(item))
      for (const enemy of enemies) this.customEnemies = [...this.customEnemies.filter((item) => item.name !== enemy.name), enemy]
      for (const role of roles) this.customRoles = [...this.customRoles.filter((item) => item.key !== role.key), role]
      this.persist()
      return enemies.length + roles.length
    },
    exportBundle(): string {
      return JSON.stringify({ version: 1, customEnemies: this.customEnemies, customRoles: this.customRoles }, null, 2)
    },
    reset() {
      this.customEnemies = []
      this.customRoles = []
      this.persist()
    },
  },
})
