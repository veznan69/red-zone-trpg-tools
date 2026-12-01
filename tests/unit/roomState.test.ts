import { describe, expect, it } from 'vitest'
import { publicSnapshot } from '../../src/lib/lan/roomState'
import type { RoomSnapshot } from '../../src/types/lan'

function sample(): RoomSnapshot {
  const activeMap = {
    version: 1,
    mode: 'grid' as const,
    grid: { cellSize: 44, cols: 20, rows: 14 },
    tokens: [
      { id: 't1', x: 1, y: 1, label: '玩家', color: '#00F0FF', kind: 'player' as const, hp: 10, maxHp: 10, visibleToPlayers: true },
      { id: 't2', x: 2, y: 2, label: '伏兵', color: '#FF3B6B', kind: 'enemy' as const, hp: 10, maxHp: 10, visibleToPlayers: false },
    ],
    markers: [],
    lines: [],
    fog: [],
    initiativeIds: [],
    zoom: 1,
    activeTool: 'select' as const,
  }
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
    map: activeMap,
    mapLibrary: [
      { ...activeMap, title: '任务地图' },
      { ...activeMap, title: '非任务地图' },
    ],
    mapActiveId: '任务地图',
    documents: [],
    currentDocumentId: '',
    dice: [],
  }
}

describe('房间快照', () => {
  it('主持人视图保留秘密、隐藏棋子和完整地图库', () => {
    const snapshot = publicSnapshot(sample(), 'gm')
    expect(snapshot.session.secrets).toBe('主持人秘密')
    expect(snapshot.map.tokens).toHaveLength(2)
    expect(snapshot.mapLibrary).toHaveLength(2)
    expect(snapshot.mapLibrary[0].tokens).toHaveLength(2)
  })

  it('玩家视图裁剪秘密、隐藏棋子和地图库中的隐藏棋子', () => {
    const snapshot = publicSnapshot(sample(), 'player')
    expect(snapshot.session.secrets).toBe('')
    expect(snapshot.map.tokens).toHaveLength(1)
    expect(snapshot.map.tokens[0].label).toBe('玩家')
    expect(snapshot.mapLibrary).toHaveLength(2)
    expect(snapshot.mapLibrary.every((entry) => entry.tokens.length === 1)).toBe(true)
    expect(snapshot.mapActiveId).toBe('任务地图')
  })

  it('兼容缺少地图库字段的旧快照', () => {
    const legacy = sample() as Partial<RoomSnapshot>
    delete legacy.mapLibrary
    delete legacy.mapActiveId
    const snapshot = publicSnapshot(legacy as RoomSnapshot, 'player')
    expect(snapshot.mapLibrary).toEqual([])
    expect(snapshot.mapActiveId).toBe('')
  })
})
