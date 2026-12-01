export type Role = 'gm' | 'player'

export type MemberStatus = 'active' | 'away' | 'left' | 'archived'

export interface Character {
  id: string
  name: string
  handle: string
  role: string
  attributes: Record<string, number>
  skills: Record<string, number>
  hp: number
  maxHp: number
  humanity: number
  maxHumanity: number
  luck: number
  armor: number
  weapons: string
  cyberware: string
  notes: string
}

export interface Member {
  id: string
  name: string
  isGM: boolean
  status: MemberStatus
  characterId?: string
  joinedAt: number
  leftAt?: number
}

export interface SessionState {
  version: number
  sessionId: string
  role: Role
  title: string
  members: Member[]
  characters: Record<string, Character>
  activeCharacterId?: string
  initiativeTurn: number
  notes: string
  secrets: string
}

export interface InitiativeEntry {
  id: string
  name: string
  reaction: number
  roll: number
  total: number
  isPlayer: boolean
}
