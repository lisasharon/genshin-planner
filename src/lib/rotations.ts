import type { Character } from '../data/characters'

const SKILL: Record<string, string> = {
  zhongli: '长按元素战技开玉璋护盾',
  diona: '长按元素战技开盾，血线低时再开元素爆发',
  layla: '开元素战技生成护盾',
  thoma: '开元素战技和元素爆发叠盾',
  kirara: '长按元素战技开盾',
  lanyan: '开元素战技开盾并扩散',
  citlali: '开元素战技开盾并挂冰',
  zibai: '开元素战技进入输出，再用普通攻击',
  bennett: '开元素爆发，站进鼓舞领域',
  jean: '开元素爆发治疗并扩散',
  charlotte: '开元素爆发治疗',
  kokomi: '开元素战技放水母，必要时开爆发治疗',
  barbara: '开元素战技治疗',
  xianyun: '开元素爆发治疗，并给下落攻击',
  xilonen: '开元素战技采样后进入夜魂加持',
  kazuha: '开元素战技聚怪并扩散',
  sucrose: '开元素战技聚怪并扩散',
  venti: '开元素爆发聚怪',
  faruzan: '开元素爆发给风伤加成',
  furina: '开元素战技召唤沙龙成员，再开元素爆发',
  escoffier: '开元素战技和元素爆发挂冰并治疗',
  shenhe: '开元素战技和元素爆发给冰翎',
  mona: '开元素爆发挂泡影',
  xingqiu: '开元素战技，再开元素爆发挂水',
  yelan: '开元素战技，再开元素爆发挂水',
  xiangling: '开元素战技，再开元素爆发转火',
  fischl: '开元素战技召唤奥兹挂雷',
  yae: '连续开元素战技放下杀生樱',
  raiden: '开元素战技协同攻击，爆发期间用普通攻击',
  ororon: '开元素战技挂雷',
  kuki: '开元素战技治疗并挂雷',
  beidou: '开元素爆发反击挂雷',
  nahida: '开元素战技连上敌人，再开元素爆发',
  baizhu: '开元素战技和元素爆发治疗挂草',
  yaoyao: '开元素爆发治疗挂草',
  skirk: '开元素战技进入输出状态，用普通攻击连段',
  ayaka: '开元素战技后接元素爆发，再用普通攻击',
  wriothesley: '开元素战技后用普通攻击和重击',
  ganyu: '开元素爆发后用瞄准射击',
  ayato: '开元素战技后用普通攻击',
  neuvillette: '开元素战技和元素爆发后，用重击输出',
  tartaglia: '开元素战技进入近战，再用普通攻击',
  mualani: '开元素战技进入夜魂加持后冲刺攻击',
  hutao: '开元素战技进入彼岸，再用重击',
  arlecchino: '开元素战技标记敌人，再用普通攻击',
  mavuika: '开元素爆发进入战斗状态，再用普通攻击或重击',
  lyney: '开元素战技后用瞄准射击',
  yoimiya: '开元素战技后用普通攻击',
  diluc: '开元素爆发后，元素战技接普通攻击',
  xiao: '开元素爆发后连续下落攻击',
  wanderer: '开元素战技进入飞行，再用普通攻击',
  chasca: '开元素战技进入瞄准，用不同元素子弹输出',
  varka: '开元素战技和元素爆发后，用普通攻击输出',
  cyno: '开元素爆发后用普通攻击',
  clorinde: '开元素战技进入夜巡后输出',
  varesa: '开元素战技后下落攻击',
  flins: '开元素战技和元素爆发后输出',
  navia: '开元素战技收集结晶后开炮',
  itto: '开元素爆发后用普通攻击',
  ningguang: '开元素战技和元素爆发后重击',
  noelle: '开元素爆发后用普通攻击，并提供治疗',
  tighnari: '开元素爆发后用瞄准射击',
  alhaitham: '开元素战技后用普通攻击和元素爆发',
  kinich: '开元素战技进入夜魂加持后输出',
  nicole: '开元素战技和元素爆发提供攻击与护盾',
  iansan: '开元素战技和元素爆发提供攻击与治疗',
  chevreuse: '开元素战技和元素爆发治疗并减抗',
  rosaria: '开元素战技和元素爆发挂冰',
  kaeya: '开元素爆发挂冰',
  qiqi: '开元素战技治疗',
  sayu: '开元素爆发治疗',
}

function skillOf(character: Character) {
  if (SKILL[character.id]) return SKILL[character.id]
  if (character.id.startsWith('traveler-')) return '开元素战技和元素爆发'
  if (character.roles.includes('shielder')) return '开元素战技开盾'
  if (character.roles.includes('healer')) return '开元素战技或元素爆发治疗'
  if (character.roles.includes('dps')) return '开元素战技和元素爆发后站场输出'
  return '开元素战技，再开元素爆发'
}

function mainDps(members: Character[]) {
  return [...members].sort((a, b) => {
    const dpsGap = Number(b.roles.includes('dps')) - Number(a.roles.includes('dps'))
    return dpsGap || b.power - a.power
  })[0]
}

function supportOrder(members: Character[], dps: Character) {
  const rest = members.filter((item) => item.id !== dps.id)
  const rank = (item: Character) => {
    if (item.roles.includes('shielder')) return 0
    if (item.roles.includes('healer') || item.roles.includes('support')) return 1
    return 2
  }
  return [...rest].sort((a, b) => rank(a) - rank(b) || b.power - a.power)
}

export function rotationNotes(members: Character[], scene: string) {
  if (members.length === 0) return ['当前没有可上场角色。']
  const dps = mainDps(members)
  const supports = supportOrder(members, dps)
  const notes: string[] = []

  if (scene === '11-first') {
    const electro = members.find((item) => item.element === 'electro')
    if (electro) notes.push(`第2间开场切${electro.name}，${skillOf(electro)}，把霜夜灵嗣的雷元素条打满，再进入下面的循环。`)
  }
  if (scene === '11-second') {
    notes.push('第3间继续让主C站场，打免疫水伤的浊水幻灵。')
  }
  if (scene === '12-second') {
    notes.push('守望者记录时，第一次用同一种元素打满，第二次换成另一种元素。')
  }
  if (scene.startsWith('第10幕')) {
    notes.push('匿叶龙山王吐出燃爆弹后，先用火元素技能点燃，再继续输出。')
  }
  if (scene.startsWith('第8幕')) {
    const healer = members.find((item) => item.roles.includes('healer'))
    if (healer) notes.push(`月守宫上茧后，切${healer.name}${skillOf(healer)}，把生命回到满再输出。`)
  }
  if (scene.startsWith('第3幕') || scene.startsWith('第6幕')) {
    notes.push('场力发生装置开重力场后，可以跳起来用下落攻击打核心。')
  }

  supports.forEach((character, index) => {
    notes.push(`${index === 0 ? '先' : '再'}切${character.name}，${skillOf(character)}。`)
  })
  notes.push(`最后切${dps.name}，${skillOf(dps)}。技能冷却后，再从辅助重新轮一遍。`)
  return notes
}
