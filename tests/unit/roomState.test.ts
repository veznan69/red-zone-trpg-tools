import { describe, expect, it } from 'vitest'
import { publicSnapshot } from '../../src/lib/lan/roomState'
import type { RoomSnapshot } from '../../src/types/lan'

function sample(): RoomSnapshot {
  return {
    session: {
      version: 1,
      sessionId: 'room-1',
      title: '夜之城',
      members: [],
      characters: {},
      initiativeTurn: 0,
      notes: '公开笔记',
      secrets: '主持人秘密',
    },
    initiative: [],
    map: {
      version: 1,
      mode: 'grid',
      grid: { cellSize: 44, cols: 20, rows: 14 },
      tokens: [
        { id: 't1', x: 1, y: 1, label: '玩家', color: '#00F0FF', kind: 'player', hp: 10, maxHp: 10, visibleToPlayers: true },
        { id: 't2', x: 2, y: 2, label: '伏兵', color: '#FF3B6B', kind: 'enemy', hp: 10, maxHp: 10, visibleToPlayers: false },
      ],
      markers: [],
      lines: [],
      fog: [],
      initiativeIds: [],
      zoom: 1,
      activeTool: 'select',
    },
    documents: [],
    currentDocumentId: '',
    dice: [],
  }
}

describe('房间快照', () => {
  it('主持人视图保留秘密和隐藏棋子', () => {
    const snapshot = publicSnapshot(sample(), 'gm')
    expect(snapshot.session.secrets).toBe('主持人秘密')
    expect(snapshot.map.tokens).toHaveLength(2)
  })

  it('玩家视图裁剪秘密和隐藏棋子', () => {
    const snapshot = publicSnapshot(sample(), 'player')
    expect(snapshot.session.secrets).toBe('')
    expect(snapshot.map.tokens).toHaveLength(1)
    expect(snapshot.map.tokens[0].label).toBe('玩家')
  })
})
