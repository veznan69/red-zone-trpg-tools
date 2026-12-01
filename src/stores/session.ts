import { defineStore } from 'pinia'
import { nanoid } from 'nanoid'
import type { Character, InitiativeEntry, Member, MemberStatus, Role, SessionState } from '../types/session'
import { DEFAULT_ATTRIBUTES, DEFAULT_SKILLS } from '../data/cyberpunk-red'
import { notifyStoreCommit } from '../lib/lan/commitHook'

const SESSION_KEY = 'red-zone-session-v1'
const INITIATIVE_KEY = 'red-zone-initiative-v1'

function createCharacter(name: string): Character {
  return {
    id: nanoid(8),
    name,
    handle: '夜之城居民',
    role: '独行客',
    attributes: { ...DEFAULT_ATTRIBUTES },
    skills: { ...DEFAULT_SKILLS },
    hp: 35,
    maxHp: 35,
    humanity: 50,
    maxHumanity: 50,
    luck: 5,
    armor: 7,
    weapons: '军用科技手枪 · 5.56mm 突击步枪',
    cyberware: '神经加速器 · 皮下护甲',
    notes: '',
  }
}

function defaultState(): SessionState {
  const character = createCharacter('零号')
  return {
    version: 1,
    sessionId: nanoid(8),
    role: 'gm',
    title: '夜之城 · 霓虹雨夜',
    members: [
      { id: nanoid(8), name: '主持人', isGM: true, status: 'active', joinedAt: Date.now() },
      { id: nanoid(8), name: '零号', isGM: false, status: 'active', characterId: character.id, joinedAt: Date.now() },
    ],
    characters: { [character.id]: character },
    activeCharacterId: character.id,
    initiativeTurn: 0,
    notes: '',
    secrets: '高架下 connection：义体医生“银牙”掌握本次委托的真实买家信息。',
  }
}

function readJSON<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch (error) {
    console.error('本地数据解析失败', error)
    return fallback
  }
}

export const useSessionStore = defineStore('session', {
  state: () => ({
    state: readJSON<SessionState>(SESSION_KEY, defaultState()),
    initiative: readJSON<InitiativeEntry[]>(INITIATIVE_KEY, []),
  }),
  actions: {
    persist() {
      localStorage.setItem(SESSION_KEY, JSON.stringify(this.state))
      localStorage.setItem(INITIATIVE_KEY, JSON.stringify(this.initiative))
      notifyStoreCommit('session')
    },
    setRole(role: Role) {
      this.state.role = role
      this.persist()
    },
    setTitle(title: string) {
      this.state.title = title
      this.persist()
    },
    setNotes(notes: string) {
      this.state.notes = notes
      this.persist()
    },
    setSecrets(secrets: string) {
      this.state.secrets = secrets
      this.persist()
    },
    createCharacter(name: string) {
      const character = createCharacter(name)
      this.state.characters[character.id] = character
      this.persist()
      return character
    },
    updateCharacter(id: string, patch: Partial<Character>) {
      const character = this.state.characters[id]
      if (!character) return
      this.state.characters[id] = { ...character, ...patch }
      this.persist()
    },
    setActiveCharacter(id: string) {
      this.state.activeCharacterId = id
      this.persist()
    },
    activeCharacter(): Character | undefined {
      const id = this.state.activeCharacterId
      return id ? this.state.characters[id] : undefined
    },
    addMember(name: string, characterId?: string) {
      this.state.members.push({
        id: nanoid(8),
        name,
        isGM: false,
        status: 'active',
        characterId,
        joinedAt: Date.now(),
      })
      this.persist()
    },
    setMemberStatus(id: string, status: MemberStatus) {
      const member = this.state.members.find((item) => item.id === id)
      if (!member) return
      member.status = status
      member.leftAt = status === 'left' || status === 'archived' ? Date.now() : undefined
      this.persist()
    },
    transferCharacter(memberId: string, characterId: string) {
      const member = this.state.members.find((item) => item.id === memberId)
      if (!member) return
      member.characterId = characterId
      this.persist()
    },
    addInitiative(entry: InitiativeEntry) {
      this.initiative.push(entry)
      this.sortInitiative()
      this.persist()
    },
    removeInitiative(id: string) {
      this.initiative = this.initiative.filter((item) => item.id !== id)
      this.persist()
    },
    clearInitiative() {
      this.initiative = []
      this.state.initiativeTurn = 0
      this.persist()
    },
    setInitiativeTurn(turn: number) {
      this.state.initiativeTurn = turn
      this.persist()
    },
    sortInitiative() {
      this.initiative.sort((a, b) => b.total - a.total)
    },
    applyImported(state: SessionState, initiative: InitiativeEntry[]) {
      this.state = state
      this.initiative = initiative
      this.persist()
    },
  },
})
