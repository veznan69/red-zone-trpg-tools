import { defineStore } from 'pinia'
import { nanoid } from 'nanoid'
import type { DiceEvent } from '../types/lan'
import { notifyStoreCommit } from '../lib/lan/commitHook'

export const useDiceStore = defineStore('dice', {
  state: () => ({
    events: [] as DiceEvent[],
  }),
  actions: {
    push(event: Omit<DiceEvent, 'id' | 'at'>) {
      this.events.unshift({ ...event, id: nanoid(8), at: Date.now() })
      this.events = this.events.slice(0, 20)
      notifyStoreCommit('dice')
    },
    clear() {
      this.events = []
      notifyStoreCommit('dice')
    },
    applyImported(events: DiceEvent[]) {
      this.events = events
    },
  },
})
