import { describe, expect, it } from 'vitest'
import { suggestTools } from '../../src/lib/toolHints'

describe('关键词工具推荐', () => {
  it('识别战斗与地图关键词', () => {
    const tools = suggestTools('今晚在仓库区发生战斗，请打开地图并投掷先攻。')
    expect(tools).toContain('map')
    expect(tools).toContain('dice')
  })

  it('识别线索调查关键词', () => {
    expect(suggestTools('调查线索与证物，记录嫌疑人关系。')).toContain('clues')
  })
})
