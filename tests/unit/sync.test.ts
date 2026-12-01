import { describe, expect, it } from 'vitest'
import { buildBundle, parseBundle, SYNC_VERSION } from '../../src/lib/sync'
import type { MapState } from '../../src/types/map'
import type { SessionState } from '../../src/types/session'

function makeSession(): SessionState {
  return {
    version: 1,
    sessionId: 'test',
    role: 'gm',
    title: '测试会话',
    members: [],
    characters: {},
    initiativeTurn: 0,
    notes: '',
    secrets: '',
  }
}

function makeMap(): MapState {
  return {
    version: 1,
    mode: 'grid',
    grid: { cellSize: 44, cols: 20, rows: 14 },
    tokens: [],
    markers: [],
    lines: [],
    fog: [],
    initiativeIds: [],
    zoom: 1,
    activeTool: 'select',
  }
}

describe('会话同步文件', () => {
  it('导出后可按版本校验并还原', () => {
    const bundle = buildBundle({ session: makeSession(), initiative: [], map: makeMap(), documents: [] })
    const parsed = parseBundle(JSON.stringify(bundle))
    expect(parsed.version).toBe(SYNC_VERSION)
    expect(parsed.session.state.title).toBe('测试会话')
  })

  it('导出地图库与当前地图编号', () => {
    const library = [{ ...makeMap(), title: '仓库区' }]
    const bundle = buildBundle({
      session: makeSession(),
      initiative: [],
      map: makeMap(),
      mapLibrary: library,
      mapActiveId: '仓库区',
      documents: [],
    })
    const parsed = parseBundle(JSON.stringify(bundle))
    expect(parsed.mapLibrary).toHaveLength(1)
    expect(parsed.mapActiveId).toBe('仓库区')
  })

  it('兼容缺少地图库字段的旧文件', () => {
    const legacy = {
      version: SYNC_VERSION,
      exportedAt: Date.now(),
      session: { title: '旧会话', state: makeSession(), initiative: [] },
      map: makeMap(),
      documents: [],
    }
    const parsed = parseBundle(JSON.stringify(legacy))
    expect(parsed.mapLibrary).toBeUndefined()
    expect(parsed.mapActiveId).toBeUndefined()
  })

  it('拒绝不兼容的版本', () => {
    expect(() => parseBundle(JSON.stringify({ version: 99 }))).toThrow()
  })
})
