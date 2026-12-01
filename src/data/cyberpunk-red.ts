import type { AttributeDef, DVEntry } from '../types/rules'

export const ATTRIBUTES: AttributeDef[] = [
  { key: 'int', label: '智力', abbr: 'INT' },
  { key: 'ref', label: '反应', abbr: 'REF' },
  { key: 'dex', label: '敏捷', abbr: 'DEX' },
  { key: 'tech', label: '技术', abbr: 'TECH' },
  { key: 'cool', label: '酷', abbr: 'COOL' },
  { key: 'will', label: '意志', abbr: 'WILL' },
  { key: 'luck', label: '幸运', abbr: 'LUCK' },
  { key: 'move', label: '移动', abbr: 'MOVE' },
  { key: 'body', label: '体魄', abbr: 'BODY' },
  { key: 'emp', label: '共情', abbr: 'EMP' },
]

export const SKILLS: Array<{ key: string; label: string; linked: string }> = [
  { key: 'athletics', label: '运动', linked: 'dex' },
  { key: 'brawling', label: '徒手格斗', linked: 'dex' },
  { key: 'dodge', label: '闪避', linked: 'ref' },
  { key: 'melee', label: '近战武器', linked: 'dex' },
  { key: 'marksmanship', label: '远程武器', linked: 'ref' },
  { key: 'stealth', label: '潜行', linked: 'dex' },
  { key: 'perception', label: '感知', linked: 'int' },
  { key: 'tech', label: '技术', linked: 'tech' },
  { key: 'computer', label: '计算机', linked: 'int' },
  { key: 'culture', label: '通俗文化', linked: 'int' },
  { key: 'streetwise', label: '街头智慧', linked: 'cool' },
  { key: 'humanity', label: '人性', linked: 'emp' },
]

export const DV_TABLE: DVEntry[] = [
  { value: 9, label: '简单', description: '大多数普通人都能完成' },
  { value: 13, label: '日常', description: '日常任务的标准难度' },
  { value: 15, label: '困难', description: '需要专业训练' },
  { value: 17, label: '专业', description: '行业高手水准' },
  { value: 21, label: '英勇', description: '危险且需要天赋' },
  { value: 24, label: '难以置信', description: '接近人类极限' },
  { value: 29, label: '传奇', description: '几乎没有成功可能' },
]

export const CHECK_RULES = [
  '技能检定 = 属性 + 技能 + 1d10 + 修正；必须超过目标值，达到并不足够。',
  '大成功：1d10 掷出 10，再掷一次并把第二次出目加到结果上；再次 10 不再掷。',
  '大失败：1d10 掷出 1，再掷一次并从结果中减去第二次出目；再次 1 不再掷。',
  '补充检定需 GM 批准，获得 +1；花费 4 倍时间获得 +1；每消耗 1 点幸运获得 +1。',
  '检定失败后，除非成功率因某种原因提高，否则不能再次尝试。',
]

export const COMBAT_RULES = [
  '先攻 = 反应 + 1d10，由高到低行动。',
  '每个回合 = 1 次移动动作 + 1 次其他动作。',
  '移动距离 = 移动属性 × 2 米；战术图上每格按 2 米计算。攀爬、跳跃、游泳等特殊移动为半速。',
  '远程攻击：反应 + 武器技能 + 1d10，对抗由距离与武器决定的 DV。',
  '近战攻击：敏捷 + 近战技能 + 1d10，对抗对手敏捷 + 闪避 + 1d10。',
  '攻击次数等于武器的 ROF；双持武器需双方 ROF 都为 2 才能分别攻击。',
  '瞄准头部：命中检定 -8，命中并扣除护甲后造成双倍伤害。',
]

export const DEFAULT_ATTRIBUTES: Record<string, number> = {
  int: 6,
  ref: 7,
  dex: 6,
  tech: 5,
  cool: 6,
  will: 6,
  luck: 5,
  move: 6,
  body: 7,
  emp: 5,
}

export const DEFAULT_SKILLS: Record<string, number> = {
  athletics: 4,
  brawling: 3,
  dodge: 4,
  melee: 2,
  marksmanship: 6,
  stealth: 3,
  perception: 4,
  tech: 3,
  computer: 2,
  culture: 2,
  streetwise: 4,
  humanity: 2,
}
