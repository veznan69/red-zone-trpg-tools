import { DEFAULT_SKILLS } from './cyberpunk-red'
import { ROLE_ATTRIBUTE_ROWS, rowToAttributes } from './roleAttributeRows'
import type { CodexArmor, CodexEnemy, CodexSource, CodexWeapon, RolePreset } from '../types/codex'

export type { CodexArmor, CodexEnemy, CodexWeapon, RolePreset } from '../types/codex'

const WEAPON_ROWS: CodexWeapon[] = [
  { name: '中型手枪', skill: '手枪', damage: '2d6', magazine: '12（中型手枪弹）', rof: '2', hands: '1', concealable: true, price: '平价', notes: '无特殊射击模式' },
  { name: '重型手枪', skill: '手枪', damage: '3d6', magazine: '8（重型手枪弹）', rof: '2', hands: '1', concealable: true, price: '高价', notes: '无特殊射击模式' },
  { name: '超重型手枪', skill: '手枪', damage: '4d6', magazine: '8（超重型手枪弹）', rof: '1', hands: '1', concealable: false, price: '高价' },
  { name: '冲锋枪', skill: '手枪', damage: '2d6', magazine: '30（中型手枪弹）', rof: '2', hands: '1', concealable: true, price: '高价', notes: '自动射击（3）、火力压制' },
  { name: '重型冲锋枪', skill: '手枪', damage: '3d6', magazine: '30（重型手枪弹）', rof: '2', hands: '1', concealable: false, price: '高价', notes: '自动射击（3）、火力压制' },
  { name: '霰弹枪', skill: '抵肩枪械', damage: '5d6（独头弹）', magazine: '2', rof: '2', hands: '2', concealable: false, price: '昂贵', notes: '霰弹' },
  { name: '突击步枪', skill: '抵肩枪械', damage: '5d6', magazine: '25（步枪弹）', rof: '2', hands: '2', concealable: false, price: '昂贵', notes: '自动射击（4）、火力压制' },
  { name: '狙击步枪', skill: '抵肩枪械', damage: '5d6', magazine: '5（步枪弹）', rof: '1', hands: '2', concealable: false, price: '昂贵' },
  { name: '弓与弩', skill: '箭术', damage: '4d6', magazine: 'N/A（箭矢）', rof: '2', hands: '2', concealable: false, price: '高价' },
  { name: '榴弹发射器', skill: '重型武器', damage: '6d6', magazine: '2（榴弹）', rof: '2', hands: '2', concealable: false, price: '昂贵', notes: '爆炸' },
  { name: '火箭发射器', skill: '重型武器', damage: '8d6', magazine: '1（火箭弹）', rof: '2', hands: '2', concealable: false, price: '昂贵', notes: '爆炸' },
  { name: '基础弹药', skill: '—', damage: '按武器', magazine: '每10发', rof: '—', hands: '—', concealable: false, price: '10eb/10发', notes: '廉价标准弹药' },
]

const ARMOR_ROWS: CodexArmor[] = [
  { name: '皮衣', description: '游民和其他机车朋克仔的最爱。', sp: '4', penalty: '无', price: '20eb（平价）' },
  { name: '凯夫拉', description: '可以制成衣服、背心、夹克、西装，甚至是比基尼。', sp: '7', penalty: '无', price: '略贵' },
  { name: '轻型护甲夹克', description: '将凯夫拉及塑料编织在一起的复合面料。', sp: '11', penalty: '无', price: '高价' },
  { name: '中型护甲夹克', description: '更厚重的护甲夹克，加装坚固塑料衬板，并以加厚的凯夫拉面料加固。', sp: '12', penalty: '-2 反应、敏捷和移动', price: '高价' },
  { name: '重型护甲夹克', description: '最厚实的护甲夹克，结合了更高密度的凯夫拉和多层塑料网格编织的复合结构。', sp: '13', penalty: '-2 反应、敏捷和移动', price: '昂贵' },
  { name: '防弹衣', description: '经典防弹背心和防弹裤的21世纪版本。', sp: '15', penalty: '-4 反应、敏捷和移动', price: '昂贵' },
  { name: '合金装备', description: '几乎能挡下任何攻击，但穿上它的你会非常显眼。', sp: '18', penalty: '-4 反应、敏捷和移动', price: '奢华' },
  { name: '防弹盾牌', description: '透明聚碳酸酯防弹盾，能在火拼中保你周全。10点生命值，受到伤害后会减少。', sp: '10（自身 HP）', penalty: '占用一条手臂', price: '高价' },
]

export const CODEX_WEAPONS: CodexWeapon[] = WEAPON_ROWS.map((weapon) => ({
  ...weapon,
  source: { kind: 'rulebook-preview', page: '94–95', note: 'CORE 武器表；价格等级为归纳' },
}))

export const CODEX_ARMOR: CodexArmor[] = ARMOR_ROWS.map((armor) => ({
  ...armor,
  source: { kind: 'rulebook-preview', page: '96–97', note: 'CORE 护甲表' },
}))

function previewSource(page: string, note: string): CodexSource {
  return { kind: 'rulebook-preview', page, note }
}

function enemy(page: string, tier: string, data: Omit<CodexEnemy, 'tier' | 'source'>): CodexEnemy {
  return { ...data, tier, source: previewSource(page, 'CORE「杂兵与小喽啰」；关键战斗字段可核验') }
}

export const CODEX_ENEMIES: CodexEnemy[] = [
  enemy('412', '杂兵', { name: '保镖', hp: 35, armor: '凯夫拉 头部/身体 7 SP', weapons: '劣质霰弹枪 5d6 · 超重型手枪 4d6', skills: '手枪 10 · 抵肩枪械 10 · 徒手搏斗 9 · 闪避 8', note: '重伤 18，死亡豁免 6。开场护卫与门槛遭遇的可靠选择。' }),
  enemy('412', '杂兵', { name: '强化帮成员', hp: 20, armor: '皮衣 头部/身体 4 SP', weapons: '劣质超重型手枪 4d6 · 撕裂者 2d6', skills: '手枪 10 · 近战 9 · 闪避 7 · 街头智慧 6', note: '重伤 10，死亡豁免 2。适合成群出现，注意近战突进。' }),
  enemy('413', '杂兵', { name: '公路帮成员', hp: 25, armor: '皮衣 4 SP', weapons: '超重型手枪 4d6 · 轻型近战武器 1d6 · 弩 4d6', skills: '手枪 9 · 箭术 9 · 驾驶地面载具 9', note: '重伤 13，死亡豁免 3。公路伏击与车队冲突的常见对手。' }),
  enemy('413', '杂兵', { name: '特勤人员', hp: 30, armor: '凯夫拉 7 SP', weapons: '劣质突击步枪 5d6 · 中型近战武器 2d6 · 超重型手枪 4d6', skills: '抵肩枪械 12 · 手枪 10 · 战术 9', note: '重伤 15，死亡豁免 5。受训保安，常成队并呼叫支援。' }),
  enemy('414', '精英', { name: '网行者', hp: 30, armor: '博维生命紧身服 11 SP', weapons: '超重型手枪 4d6', skills: '交互界面 4 · 密码学 11 · 电子/安防技术 11', note: '重伤 15，死亡豁免 3。危险在赛博空间，而非正面交火。' }),
  enemy('414', '精英', { name: '复垦者首领', hp: 40, armor: '轻型护甲夹克 11 SP', weapons: '霰弹枪 5d6 · 重型手枪 3d6 · 重型近战武器 3d6', skills: '抵肩枪械 14 · 手枪 12 · 近战 12', note: '重伤 20，死亡豁免 6。荒原帮派头目，常带随从。' }),
  enemy('415', '小头目', { name: '安保队长', hp: 40, armor: '中型护甲夹克 12 SP', weapons: '突击步枪 5d6 · 超重型手枪 4d6 · 防弹盾牌', skills: '抵肩枪械 16 · 战术 14 · 手枪 13', note: '重伤 20，死亡豁免 7。企业安保的小队核心。' }),
  enemy('415', '小头目', { name: '先锋', hp: 40, armor: '轻型护甲夹克 11 SP', weapons: '突击步枪 5d6 · 轻型近战武器 1d6 · 超重型手枪 4d6', skills: '抵肩枪械 15 · 驾驶地面载具 14 · 手枪 12', note: '重伤 20，死亡豁免 6。擅长冲阵与包抄。' }),
  enemy('416', '小头目', { name: '纵火狂', hp: 35, armor: '轻型护甲夹克 11 SP', weapons: '火焰喷射器 3d6 · 重型近战武器 3d6 · 重型手枪 3d6', skills: '重型武器 15 · 近战 13 · 手枪 12', note: '重伤 18，死亡豁免 5。优先威胁掩体与密集队形。' }),
  enemy('416', '头目', { name: '赛博精神病', hp: 55, armor: '皮下护甲 11 SP', weapons: '弹出式榴弹发射器 6d6 · 赛博蛇 4d6 · 弹出式重型冲锋枪 3d6 · 狼爪 3d6', skills: '重型武器 16 · 手枪 16 · 近战 16', note: '重伤 28，死亡豁免 10。高威胁头目，建议作为任务高潮。' }),
]

const baseSkills = { ...DEFAULT_SKILLS }

function skillPreset(pairs: Array<[string, number]>): Record<string, number> {
  return { ...baseSkills, ...Object.fromEntries(pairs) }
}

function roleSource(page: string): CodexSource {
  return previewSource(page, '属性模板第 1 组可核验；技能、武器、护甲与初始资金为整理推导')
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    key: 'rockerboy', name: '摇滚小子', ability: '魅力冲击',
    description: '街头诗人、反叛者与舆论点火者，用表演和话语影响人群。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.rockerboy[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.rockerboy,
    source: roleSource('74'),
    skills: skillPreset([['performance', 6], ['composition', 6], ['streetwise', 6], ['persuasion', 6], ['humanPerception', 6]]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×50 · 重型近战武器或闪光弹 · 催泪弹×2',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'solo', name: '佣兵', ability: '战斗意识',
    description: '精英战斗机器，专精火力和战场感知。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.solo[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.solo,
    source: roleSource('74'),
    skills: skillPreset([['autoFire', 6], ['pistol', 6], ['shoulder', 6], ['melee', 6], ['interrogation', 6], ['resistTorture', 6], ['tactics', 6]]),
    weapons: '突击步枪 · 超重型手枪 · 重型近战武器或防弹盾 · 基础超重型手枪弹药×30 · 基础步枪弹药×70',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'netrunner', name: '网行者', ability: '交互界面',
    description: '后网络时代的赛博黑客，靠赛博碟板与程序突入系统。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.netrunner[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.netrunner,
    source: roleSource('74'),
    skills: skillPreset([['crypto', 6], ['electronics', 6], ['cybertech', 6], ['librarySearch', 6], ['composition', 6]]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×30',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'techie', name: '技工', ability: '创客',
    description: '修理、改装和发明一切的技术怪才。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.techie[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.techie,
    source: roleSource('75'),
    skills: skillPreset([['cybertech', 6], ['electronics', 6], ['basicTech', 6], ['groundVehicleTech', 6], ['composition', 6]]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×30',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'medtech', name: '技医', ability: '医学',
    description: '街头医生与赛博组件技师，负责缝合血肉与金属。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.medtech[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.medtech,
    source: roleSource('75'),
    skills: skillPreset([['medicine', 6], ['cybertech', 6], ['basicTech', 6], ['firstAid', 6], ['science', 6]]),
    weapons: '霰弹枪或突击步枪 · 基础弹药 · 闪光弹',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'media', name: '媒体人', ability: '公信力',
    description: '记者、主播与网红，用镜头和报道撬动真相。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.media[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.media,
    source: roleSource('75'),
    skills: skillPreset([['persuasion', 6], ['humanPerception', 6], ['composition', 6], ['streetwise', 6], ['photography', 6]]),
    weapons: '重型手枪或超重型手枪 · 基础重型手枪弹药×50 或 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'exec', name: '主管', ability: '团队协作',
    description: '企业权力的协调人，靠资源、人脉和团队达成目标。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.exec[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.exec,
    source: roleSource('76'),
    skills: skillPreset([['accounting', 6], ['bureaucracy', 6], ['business', 6], ['persuasion', 6], ['humanPerception', 6]]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'lawman', name: '执法者', ability: '后备支援',
    description: '从街头到公路的顶级执法力量，擅长调查与压制。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.lawman[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.lawman,
    source: roleSource('76'),
    skills: skillPreset([['autoFire', 6], ['pistol', 6], ['shoulder', 6], ['criminalScience', 6], ['interrogation', 6]]),
    weapons: '突击步枪或霰弹枪 · 重型手枪 · 基础步枪弹药×100 或 基础霰弹枪弹药×100 · 基础独头弹弹药×100',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11 · 防弹盾或烟雾弹×2', startingEb: 500,
  },
  {
    key: 'fixer', name: '中间人', ability: '操盘手',
    description: '掮客、组织者和情报贩子，街头资源的中转站。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.fixer[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.fixer,
    source: roleSource('76'),
    skills: skillPreset([['bribery', 6], ['streetwise', 6], ['trading', 6], ['persuasion', 6], ['humanPerception', 6]]),
    weapons: '重型手枪或超重型手枪 · 基础重型手枪弹药×50 或 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
  {
    key: 'nomad', name: '游民', ability: '机车',
    description: '公路战士与运输专家，靠车队、载具和家族维系连接。',
    attributes: rowToAttributes(ROLE_ATTRIBUTE_ROWS.nomad[0]), attributeRows: ROLE_ATTRIBUTE_ROWS.nomad,
    source: roleSource('77'),
    skills: skillPreset([['drivingGround', 6], ['shoulder', 6], ['pistol', 6], ['melee', 6], ['wildernessSurvival', 6]]),
    weapons: '重型手枪或超重型手枪 · 基础重型手枪弹药×50 或 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11', startingEb: 500,
  },
]

export function attributesForRow(key: string, roll: number): Record<string, number> {
  const rows = ROLE_ATTRIBUTE_ROWS[key]
  if (!rows?.length) return {}
  return rowToAttributes(rows[Math.min(rows.length - 1, Math.max(0, roll - 1))])
}
