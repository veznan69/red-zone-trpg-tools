export interface ToolDefinition {
  id: string
  name: string
  description: string
  keywords: string[]
  defaultEnabled: boolean
}

export const TOOLS: ToolDefinition[] = [
  {
    id: 'dice',
    name: '骰子与检定',
    description: '1d10、属性技能检定、大成功与大失败判定。',
    keywords: ['检定', '骰', '投掷', '先攻', '1d10', '幸运', '难度值', 'dv'],
    defaultEnabled: true,
  },
  {
    id: 'map',
    name: '战术地图',
    description: '方格移动、掩体、射程测量和先攻顺序。',
    keywords: ['地图', '格', '移动', '掩体', '战斗', '先攻', '射程', '场景'],
    defaultEnabled: true,
  },
  {
    id: 'character',
    name: '角色卡',
    description: '属性、技能、生命值、人性与装备记录。',
    keywords: ['角色卡', '属性', '技能', '生命值', '人性', '装备'],
    defaultEnabled: true,
  },
  {
    id: 'clues',
    name: '线索板',
    description: '记录线索、证物与待办调查事项。',
    keywords: ['线索', '调查', '证物', '笔记', '档案'],
    defaultEnabled: false,
  },
  {
    id: 'npc',
    name: 'NPC 速查',
    description: '记录街区人物、势力和对话要点。',
    keywords: ['npc', '人物', '势力', '帮派', '居民'],
    defaultEnabled: false,
  },
  {
    id: 'rules',
    name: '规则速查',
    description: 'DV 表、攻击、移动和动作规则。',
    keywords: ['规则', 'dv', '战斗', '攻击', '动作'],
    defaultEnabled: true,
  },
]
