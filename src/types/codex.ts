export type CodexSourceKind = 'rulebook-preview' | 'character-sheet' | 'derived' | 'custom'

export interface CodexSource {
  kind: CodexSourceKind
  page?: string
  note: string
}

export interface CodexEnemy {
  name: string
  hp: number
  armor: string
  weapons: string
  skills: string
  note: string
  tier?: string
  source?: CodexSource
}

export interface RolePreset {
  key: string
  name: string
  ability: string
  description: string
  attributes: Record<string, number>
  attributeRows?: number[][]
  skills: Record<string, number>
  weapons: string
  armor: string
  startingEb: number
  source?: CodexSource
}

export interface CodexWeapon {
  name: string
  skill: string
  damage: string
  magazine: string
  rof: string
  hands: string
  concealable: boolean
  price: string
  notes?: string
  source?: CodexSource
}

export interface CodexArmor {
  name: string
  description: string
  sp: string
  penalty: string
  price: string
  source?: CodexSource
}

export interface CustomCodexBundle {
  version: number
  customEnemies: CodexEnemy[]
  customRoles: RolePreset[]
}
