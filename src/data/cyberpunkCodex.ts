import { DEFAULT_SKILLS } from './cyberpunk-red'

export interface CodexWeapon {
  name: string
  skill: string
  damage: string
  magazine: string
  rof: string
  hands: string
  concealable: boolean
  price: string
  notes?: string
}

export interface CodexArmor {
  name: string
  description: string
  sp: string
  penalty: string
  price: string
}

export interface CodexEnemy {
  name: string
  hp: number
  armor: string
  weapons: string
  skills: string
  note: string
}

export interface RolePreset {
  key: string
  name: string
  ability: string
  description: string
  attributes: Record<string, number>
  skills: Record<string, number>
  weapons: string
  armor: string
  startingEb: number
}

export const CODEX_WEAPONS: CodexWeapon[] = [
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

export const CODEX_ARMOR: CodexArmor[] = [
  { name: '皮衣', description: '游民和其他机车朋克仔的最爱。', sp: '4', penalty: '无', price: '20eb（平价）' },
  { name: '凯夫拉', description: '可以制成衣服、背心、夹克、西装，甚至是比基尼。', sp: '7', penalty: '无', price: '略贵' },
  { name: '轻型护甲夹克', description: '将凯夫拉及塑料编织在一起的复合面料。', sp: '11', penalty: '无', price: '高价' },
  { name: '中型护甲夹克', description: '更厚重的护甲夹克，加装坚固塑料衬板，并以加厚的凯夫拉面料加固。', sp: '12', penalty: '-2 反应、敏捷和移动', price: '高价' },
  { name: '重型护甲夹克', description: '最厚实的护甲夹克，结合了更高密度的凯夫拉和多层塑料网格编织的复合结构。', sp: '13', penalty: '-2 反应、敏捷和移动', price: '昂贵' },
  { name: '防弹衣', description: '经典防弹背心和防弹裤的21世纪版本。', sp: '15', penalty: '-4 反应、敏捷和移动', price: '昂贵' },
  { name: '合金装备', description: '几乎能挡下任何攻击，但穿上它的你会非常显眼。', sp: '18', penalty: '-4 反应、敏捷和移动', price: '奢华' },
  { name: '防弹盾牌', description: '透明聚碳酸酯防弹盾，能在火拼中保你周全。10点生命值，受到伤害后会减少。', sp: '10（自身 HP）', penalty: '占用一条手臂', price: '高价' },
]

export const CODEX_ENEMIES: CodexEnemy[] = [
  { name: '街头混混', hp: 15, armor: '皮衣 SP4', weapons: '中型手枪 / 棍棒', skills: '徒手搏斗 4 · 手枪 4 · 潜行 4', note: '常见街头威胁，适合作为开场遭遇。' },
  { name: '帮派枪手', hp: 25, armor: '轻型护甲夹克 SP11', weapons: '冲锋枪 / 霰弹枪', skills: '手枪 5 · 抵肩枪械 5 · 街头智慧 5', note: '有组织交火，注意掩体和火力压制。' },
  { name: '企业保安', hp: 30, armor: '中型护甲夹克 SP12', weapons: '突击步枪 / 重型手枪', skills: '抵肩枪械 6 · 战术 5 · 电子/安防技术 5', note: '纪律较好，常成队出现，配合安保系统。' },
  { name: '游民公路战士', hp: 35, armor: '重型护甲夹克 SP13', weapons: '突击步枪 / 重型近战武器', skills: '抵肩枪械 6 · 驾驶地面载具 6 · 野外生存 5', note: '载具交战中出现，擅长机动与骚扰。' },
]

const baseSkills = { ...DEFAULT_SKILLS }

function skillPreset(pairs: Array<[string, number]>): Record<string, number> {
  return { ...baseSkills, ...Object.fromEntries(pairs) }
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    key: 'rockerboy',
    name: '摇滚小子',
    ability: '魅力冲击',
    description: '街头诗人、反叛者与舆论点火者，用表演和话语影响人群。',
    attributes: { int: 6, ref: 6, dex: 6, tech: 5, cool: 8, will: 7, luck: 6, move: 6, body: 5, emp: 8 },
    skills: skillPreset([
      ['performance', 6],
      ['composition', 6],
      ['streetwise', 6],
      ['persuasion', 6],
      ['humanPerception', 6],
    ]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×50 · 重型近战武器或闪光弹 · 催泪弹×2',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'solo',
    name: '佣兵',
    ability: '战斗意识',
    description: '精英战斗机器，专精火力和战场感知。',
    attributes: { int: 6, ref: 8, dex: 8, tech: 5, cool: 6, will: 7, luck: 5, move: 7, body: 8, emp: 5 },
    skills: skillPreset([
      ['autoFire', 6],
      ['pistol', 6],
      ['shoulder', 6],
      ['melee', 6],
      ['interrogation', 6],
      ['resistTorture', 6],
      ['tactics', 6],
    ]),
    weapons: '突击步枪 · 超重型手枪 · 重型近战武器或防弹盾 · 基础超重型手枪弹药×30 · 基础步枪弹药×70',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'netrunner',
    name: '网行者',
    ability: '接口',
    description: '后网络时代的赛博黑客，靠赛博碟板与程序突入系统。',
    attributes: { int: 8, ref: 6, dex: 6, tech: 8, cool: 6, will: 6, luck: 5, move: 5, body: 5, emp: 6 },
    skills: skillPreset([
      ['crypto', 6],
      ['electronics', 6],
      ['cybertech', 6],
      ['librarySearch', 6],
      ['composition', 6],
    ]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×30',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'techie',
    name: '技工',
    ability: '创客',
    description: '修理、改装和发明一切的技术怪才。',
    attributes: { int: 7, ref: 6, dex: 6, tech: 9, cool: 5, will: 6, luck: 5, move: 5, body: 5, emp: 6 },
    skills: skillPreset([
      ['cybertech', 6],
      ['electronics', 6],
      ['basicTech', 6],
      ['groundVehicleTech', 6],
      ['composition', 6],
    ]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×30',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'medtech',
    name: '技医',
    ability: '医学',
    description: '街头医生与赛博组件技师，负责缝合血肉与金属。',
    attributes: { int: 8, ref: 6, dex: 6, tech: 8, cool: 6, will: 7, luck: 5, move: 5, body: 5, emp: 7 },
    skills: skillPreset([
      ['medicine', 6],
      ['cybertech', 6],
      ['basicTech', 6],
      ['firstAid', 6],
      ['science', 6],
    ]),
    weapons: '霰弹枪或突击步枪 · 基础弹药 · 闪光弹',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'media',
    name: '媒体人',
    ability: '公信力',
    description: '记者、主播与网红，用镜头和报道撬动真相。',
    attributes: { int: 7, ref: 6, dex: 6, tech: 6, cool: 8, will: 6, luck: 5, move: 6, body: 5, emp: 7 },
    skills: skillPreset([
      ['persuasion', 6],
      ['humanPerception', 6],
      ['composition', 6],
      ['streetwise', 6],
      ['photography', 6],
    ]),
    weapons: '重型手枪或超重型手枪 · 基础重型手枪弹药×50 或 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'exec',
    name: '主管',
    ability: '团队协作',
    description: '企业权力的协调人，靠资源、人脉和团队达成目标。',
    attributes: { int: 8, ref: 5, dex: 5, tech: 6, cool: 7, will: 7, luck: 6, move: 5, body: 5, emp: 6 },
    skills: skillPreset([
      ['accounting', 6],
      ['bureaucracy', 6],
      ['business', 6],
      ['persuasion', 6],
      ['humanPerception', 6],
    ]),
    weapons: '超重型手枪 · 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'lawman',
    name: '执法者',
    ability: '执法权限',
    description: '从街头到公路的顶级执法力量，擅长调查与压制。',
    attributes: { int: 7, ref: 7, dex: 6, tech: 5, cool: 6, will: 7, luck: 5, move: 6, body: 7, emp: 5 },
    skills: skillPreset([
      ['autoFire', 6],
      ['pistol', 6],
      ['shoulder', 6],
      ['criminalScience', 6],
      ['interrogation', 6],
    ]),
    weapons: '突击步枪或霰弹枪 · 重型手枪 · 基础步枪弹药×100 或 基础霰弹枪弹药×100 · 基础独头弹弹药×100',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11 · 防弹盾或烟雾弹×2',
    startingEb: 500,
  },
  {
    key: 'fixer',
    name: '中间人',
    ability: '交易',
    description: '掮客、组织者和情报贩子，街头资源的中转站。',
    attributes: { int: 8, ref: 6, dex: 5, tech: 6, cool: 8, will: 7, luck: 6, move: 5, body: 5, emp: 7 },
    skills: skillPreset([
      ['bribery', 6],
      ['streetwise', 6],
      ['trading', 6],
      ['persuasion', 6],
      ['humanPerception', 6],
    ]),
    weapons: '重型手枪或超重型手枪 · 基础重型手枪弹药×50 或 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
  {
    key: 'nomad',
    name: '游民',
    ability: '机车',
    description: '公路战士与运输专家，靠车队、载具和家族维系连接。',
    attributes: { int: 6, ref: 7, dex: 7, tech: 6, cool: 6, will: 7, luck: 5, move: 8, body: 8, emp: 6 },
    skills: skillPreset([
      ['drivingGround', 6],
      ['shoulder', 6],
      ['pistol', 6],
      ['melee', 6],
      ['wildernessSurvival', 6],
    ]),
    weapons: '重型手枪或超重型手枪 · 基础重型手枪弹药×50 或 基础超重型手枪弹药×50',
    armor: '轻型护甲夹克 身体 SP11 · 轻型护甲夹克 头部 SP11',
    startingEb: 500,
  },
]
