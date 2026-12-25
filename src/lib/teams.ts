import { CHARACTER_BY_ID, isRecommendedForTeams, type Character } from '../data/characters'
import { THEATER } from '../data/season'
import { rotationNotes } from './rotations'

export interface TeamPlan {
  name: string
  members: Character[]
  score: number
  notes: string[]
  viable: boolean
  substitutes?: Record<string, Character[]>
}

export interface AbyssLineup {
  first: TeamPlan
  second: TeamPlan
  score: number
  viable: boolean
}

export interface AbyssFloorPlan {
  floor: number
  lineups: AbyssLineup[]
  warnings: string[]
}

export interface AbyssPlan {
  floors: AbyssFloorPlan[]
  warnings: string[]
}

export interface TheaterActPlan {
  name: string
  boss: string
  tip: string
  teams: TeamPlan[]
  staminaNote: string
  blessingHint: string
}

export interface TheaterBlessingAdvice {
  opening: string
  steps: string[]
}

export type CharacterLevels = Record<string, number>

export interface TheaterPlan {
  eligible: Character[]
  ownedEligible: Character[]
  missingOpening: Character[]
  acts: TheaterActPlan[]
  warnings: string[]
  blessings: TheaterBlessingAdvice
}

export interface PullAdvice {
  id: string
  name: string
  owned: boolean
  priority: '建议抽取' | '可以观望' | '已经持有'
  reason: string
}

interface Template {
  name: string
  score: number
  slots: string[][]
  notes: string[]
  require?: (members: Character[]) => boolean
}

function ownedSet(ids: string[]) {
  return new Set(ids)
}

function levelOf(levels: CharacterLevels, id: string) {
  return levels[id] ?? 90
}

function withLevel(character: Character, levels: CharacterLevels, trial = false): Character {
  const level = trial ? 90 : levelOf(levels, character.id)
  const factor = level >= 90 ? 1 : level >= 80 ? 0.9 : level >= 70 ? 0.75 : level >= 60 ? 0.55 : level >= 40 ? 0.3 : 0.15
  return { ...character, power: Math.max(1, Math.round(character.power * factor)) }
}

function teamRoster(ids: string[], levels: CharacterLevels = {}) {
  const owned = ids
    .map((id) => CHARACTER_BY_ID[id])
    .filter(Boolean)
    .filter(isRecommendedForTeams)
    .map((character) => withLevel(character, levels))
  const built = owned.filter((character) => levelOf(levels, character.id) >= 60)
  return built.length >= 8 ? built : owned
}

function rosterScore(members: Character[]) {
  return members.reduce((sum, item) => sum + item.power + (item.rarity === 5 ? 4 : 0), 0)
}

function hasSustain(members: Character[]) {
  return members.some((item) => item.roles.includes('healer') || item.roles.includes('shielder'))
}

function hasCarry(members: Character[]) {
  return members.some(
    (item) => item.roles.includes('dps') || (item.roles.includes('subdps') && item.power >= 7),
  )
}

function greedyTeam(
  pool: Character[],
  used: Set<string>,
  prefer: (item: Character) => number,
  name: string,
  notes: string[],
  required: Array<(item: Character) => boolean> = [],
): TeamPlan {
  const available = pool.filter((item) => !used.has(item.id))
  const ranked = [...available].sort((a, b) => prefer(b) - prefer(a) || b.rarity - a.rarity || b.power - a.power)
  const members: Character[] = []
  const take = (predicate: (item: Character) => boolean) => {
    const found = ranked.find((item) => !members.includes(item) && predicate(item))
    if (found) members.push(found)
  }
  take((item) => item.roles.includes('dps') || (item.roles.includes('subdps') && item.power >= 7))
  take((item) => item.roles.includes('healer') || item.roles.includes('shielder'))
  required.forEach((predicate) => {
    if (!members.some(predicate)) take(predicate)
  })
  while (members.length < 4 && members.length < ranked.length) {
    const next = ranked.find((item) => !members.includes(item))
    if (!next) break
    members.push(next)
  }
  const complete =
    members.length === 4 &&
    hasCarry(members) &&
    hasSustain(members) &&
    required.every((predicate) => members.some(predicate))
  return {
    name,
    members,
    score: members.reduce((sum, item) => sum + item.power, 0),
    notes: complete ? notes : [...notes, '当前勾选人数或生存位不足，这队只能作为过渡配置。'],
    viable: false,
  }
}

const FIRST_HALF: Template[] = [
  {
    name: '星超导',
    score: 40,
    slots: [
      ['anastasya', 'mitya', 'sandrone', 'wriothesley', 'cyno', 'traveler-cryo'],
      ['danica', 'odette', 'yae', 'alyosha', 'fischl'],
      ['odette', 'anastasya', 'traveler-cryo', 'citlali', 'layla', 'rosaria'],
      ['danica', 'diona', 'qiqi', 'alyosha', 'zhongli', 'bennett', 'kokomi'],
    ],
    notes: ['上半吃星烁反应伤害加成。冰与雷同时在场，并尽量带能转化星超导的角色。'],
    require: (members) =>
      members.some((item) => item.tags.includes('stellar-conduct') || item.tags.includes('cryo')) &&
      members.some((item) => item.element === 'electro') &&
      members.some((item) => item.element === 'cryo'),
  },
  {
    name: '星扩散',
    score: 36,
    slots: [
      ['vesna', 'mizuki', 'anastasya', 'traveler-cryo'],
      ['odette', 'anastasya', 'traveler-cryo', 'citlali'],
      ['vodyanitsa', 'faruzan', 'sucrose', 'jean'],
      ['qiqi', 'diona', 'jean', 'xianyun', 'vodyanitsa'],
    ],
    notes: ['风与冰组成星扩散，同样吃上半星烁加成。风系主C若要留给下半，可改走星超导。'],
    require: (members) =>
      members.some((item) => item.element === 'anemo') && members.some((item) => item.element === 'cryo'),
  },
  {
    name: '那维莱特',
    score: 28,
    slots: [
      ['neuvillette'],
      ['furina', 'mona', 'xingqiu', 'yelan'],
      ['xilonen', 'zhongli', 'kazuha', 'sucrose', 'citlali'],
      ['baizhu', 'kokomi', 'jean', 'charlotte', 'diona'],
    ],
    notes: ['上半不强制星烁。那维莱特可用冰或火协助处理翼骏狮的雷盾。'],
  },
  {
    name: '玛薇卡火队',
    score: 26,
    slots: [
      ['mavuika', 'arlecchino', 'hutao', 'lyney'],
      ['xilonen', 'citlali', 'zhongli', 'sucrose'],
      ['bennett', 'nicole', 'xiangling', 'iansan'],
      ['furina', 'yelan', 'xingqiu', 'chevreuse', 'rosaria'],
    ],
    notes: ['火队能破翼骏狮雷盾，也能打箭士根须。12-2上半火抗较高，输出窗口要抓紧。'],
  },
  {
    name: '丝柯克冻伤',
    score: 25,
    slots: [
      ['skirk', 'ayaka', 'wriothesley', 'lohen'],
      ['escoffier', 'furina', 'shenhe', 'mona'],
      ['furina', 'xingqiu', 'yelan', 'mona'],
      ['escoffier', 'charlotte', 'diona', 'kokomi', 'jean'],
    ],
    notes: ['冰队吃第11层冰伤加成，也能处理上半多数机制。'],
  },
  {
    name: '奈芙尔月绽放',
    score: 24,
    slots: [
      ['nefer'],
      ['lauma', 'nahida', 'columbina'],
      ['columbina', 'aino', 'xingqiu', 'furina'],
      ['diona', 'yaoyao', 'baizhu', 'kuki', 'kokomi'],
    ],
    notes: ['草队可以破翼骏狮雷盾，这队已经按上半三间来组。'],
  },
]

const FLOOR11_FIRST: Template[] = [
  {
    name: '冰伤星超导',
    score: 40,
    slots: [
      ['anastasya', 'sandrone', 'skirk', 'wriothesley', 'ayaka', 'traveler-cryo'],
      ['danica', 'odette', 'yae', 'fischl', 'alyosha', 'raiden'],
      ['odette', 'citlali', 'shenhe', 'rosaria', 'layla'],
      ['danica', 'diona', 'qiqi', 'kokomi', 'bennett', 'zhongli'],
    ],
    notes: ['这队有冰系输出和雷元素：第1间清怪，第2间先用雷打满霜夜灵嗣，再换冰系输出，第3间继续打机关。'],
    require: (members) =>
      members.some((item) => item.element === 'cryo') && members.some((item) => item.element === 'electro'),
  },
  {
    name: '丝柯克冻伤',
    score: 34,
    slots: [
      ['skirk', 'ayaka', 'wriothesley', 'ganyu'],
      ['fischl', 'yae', 'raiden', 'kuki', 'beidou', 'ororon', 'iansan'],
      ['escoffier', 'furina', 'shenhe', 'mona', 'xingqiu'],
      ['escoffier', 'kuki', 'charlotte', 'diona', 'kokomi', 'jean', 'qiqi'],
    ],
    notes: ['这队同时有冰系输出和雷元素：第1间清怪，第2间先用雷打开霜夜灵嗣，第3间继续用冰系输出。'],
    require: (members) =>
      members.some((item) => item.element === 'cryo') && members.some((item) => item.element === 'electro'),
  },
]

const FLOOR11_SECOND: Template[] = [
  {
    name: '风伤扩散',
    score: 38,
    slots: [
      ['varka', 'chasca', 'xiao', 'wanderer', 'heizou'],
      ['faruzan', 'sucrose', 'kazuha', 'prune', 'xianyun'],
      ['durin', 'xiangling', 'bennett', 'fischl', 'yae'],
      ['bennett', 'zhongli', 'layla', 'xianyun', 'jean'],
    ],
    notes: ['这队有风系输出，能吃第11层风伤。第3间没有水系主C，可以直接打免疫水伤的浊水幻灵。'],
    require: (members) =>
      members.some((item) => item.element === 'anemo') &&
      !members.some((item) => item.element === 'hydro' && item.roles.includes('dps')),
  },
  {
    name: '火队蒸发',
    score: 30,
    slots: [
      ['mavuika', 'arlecchino', 'hutao', 'lyney'],
      ['xiangling', 'bennett', 'nicole', 'durin'],
      ['xingqiu', 'yelan', 'furina', 'citlali'],
      ['bennett', 'zhongli', 'thoma', 'xilonen', 'layla'],
    ],
    notes: ['这队用火系主C打第3间浊水幻灵，后台水系只负责挂水，不站场输出。第2间有治疗或护盾应对圣骸兽。'],
    require: (members) =>
      members.some((item) => item.element === 'pyro' && item.roles.includes('dps')) &&
      !members.some((item) => item.element === 'hydro' && item.roles.includes('dps')) &&
      hasSustain(members),
  },
]

const SECOND_HALF: Template[] = [
  {
    name: '法尔伽双火',
    score: 40,
    slots: [
      ['varka', 'chasca', 'xiao', 'wanderer'],
      ['durin', 'xiangling', 'mavuika', 'bennett'],
      ['nicole', 'bennett', 'thoma', 'xiangling'],
      ['prune', 'sucrose', 'faruzan', 'kazuha', 'bennett'],
    ],
    notes: ['下半需要场上风伤，并用火或雷扩散打破凛狼分身。法尔伽队把火元素留在后台即可。'],
    require: (members) => members.some((item) => item.element === 'anemo') && members.some((item) => item.element === 'pyro' || item.element === 'electro'),
  },
  {
    name: '恰斯卡混伤',
    score: 36,
    slots: [
      ['chasca'],
      ['mavuika', 'bennett', 'xiangling', 'durin'],
      ['iansan', 'ororon', 'fischl', 'yae'],
      ['bennett', 'layla', 'zhongli', 'diona'],
    ],
    notes: ['恰斯卡可同时提供风伤，以及守望者需要的火、雷记录。'],
  },
  {
    name: '砂糖扩火',
    score: 32,
    slots: [
      ['mavuika', 'arlecchino', 'hutao', 'xiangling', 'yoimiya'],
      ['sucrose', 'lanyan', 'kazuha', 'prune'],
      ['citlali', 'xingqiu', 'furina', 'mona', 'layla'],
      ['bennett', 'nicole', 'iansan', 'zhongli'],
    ],
    notes: ['没有风系主C时，让砂糖或蓝砚负责扩散。守望者记录阶段不要只打主C自己的元素。'],
    require: (members) => members.some((item) => item.tags.includes('swirl') || item.element === 'anemo'),
  },
  {
    name: '菲林斯扩雷',
    score: 30,
    slots: [
      ['flins', 'clorinde', 'raiden', 'varesa', 'cyno'],
      ['ineffa', 'fischl', 'yae', 'ororon'],
      ['columbina', 'furina', 'xingqiu', 'yelan'],
      ['sucrose', 'lanyan', 'kazuha', 'jean'],
    ],
    notes: ['雷伤配合风扩散可以处理凛狼。哥伦比娅负责守望者的水元素记录。'],
  },
  {
    name: '魈下落',
    score: 28,
    slots: [
      ['xiao', 'wanderer', 'heizou'],
      ['faruzan', 'xianyun', 'furina', 'bennett'],
      ['durin', 'xiangling', 'fischl', 'yae'],
      ['zhongli', 'bennett', 'xianyun', 'layla'],
    ],
    notes: ['魈站场时间长，能吃到场上风伤加成。这队留了护盾位应对古岩龙蜥。'],
  },
]

function teamKey(members: Character[]) {
  return members.map((item) => item.id).sort().join('|')
}

function templateFills(pool: Set<string>, template: Template) {
  const fills: TeamPlan[] = []
  const chosen: string[] = []
  const walk = (slotIndex: number) => {
    if (slotIndex === template.slots.length) {
      const members = chosen.map((id) => CHARACTER_BY_ID[id])
      if (template.require && !template.require(members)) return
      fills.push({
        name: template.name,
        members,
        score: template.score + rosterScore(members),
        notes: template.notes,
        viable: canFullStar(members),
      })
      return
    }
    template.slots[slotIndex].forEach((id) => {
      if (!pool.has(id) || chosen.includes(id) || !CHARACTER_BY_ID[id]) return
      chosen.push(id)
      walk(slotIndex + 1)
      chosen.pop()
    })
  }
  walk(0)
  return fills
}

function forEachCombination(items: Character[], size: number, visit: (members: Character[]) => void) {
  const chosen: Character[] = []
  const walk = (start: number) => {
    if (chosen.length === size) {
      visit(chosen)
      return
    }
    for (let index = start; index <= items.length - (size - chosen.length); index += 1) {
      chosen.push(items[index])
      walk(index + 1)
      chosen.pop()
    }
  }
  walk(0)
}

function carryOf(members: Character[]) {
  return [...members].sort((a, b) => {
    const carryGap =
      Number(b.roles.includes('dps') || (b.roles.includes('subdps') && b.power >= 7)) -
      Number(a.roles.includes('dps') || (a.roles.includes('subdps') && a.power >= 7))
    return carryGap || Number(b.roles.includes('dps')) - Number(a.roles.includes('dps')) || b.power - a.power
  })[0]
}

function isCarry(character: Character) {
  return character.roles.includes('dps') || (character.roles.includes('subdps') && character.power >= 7)
}

function canFullStar(members: Character[]) {
  const carries = members.filter((item) => item.roles.includes('dps'))
  const power = members.reduce((sum, item) => sum + item.power, 0)
  return (
    members.length === 4 &&
    hasCarry(members) &&
    hasSustain(members) &&
    carries.length <= 2 &&
    carryOf(members).power >= 7 &&
    power >= 28
  )
}

function addTeam(found: Map<string, TeamPlan>, members: Character[], name: string, score: number) {
  const key = teamKey(members)
  if (found.has(key)) return
  found.set(key, {
    name,
    members: [...members],
    score,
    notes: [],
    viable: true,
  })
}

function listViableTeams(
  owned: Character[],
  templates: Template[],
  fits: (members: Character[]) => boolean,
  fallback: TeamPlan,
) {
  const pool = new Set(owned.map((item) => item.id))
  const found = new Map<string, TeamPlan>()
  templates.forEach((template) => {
    templateFills(pool, template).forEach((team) => {
      if (!team.viable || !fits(team.members)) return
      found.set(teamKey(team.members), team)
    })
  })

  const consider = (members: Character[]) => {
    if (!members.every(isRecommendedForTeams)) return
    if (!canFullStar(members) || !fits(members)) return
    const carry = carryOf(members)
    addTeam(
      found,
      members,
      `${carry.name}队`,
      rosterScore(members),
    )
  }

  const ranked = [...owned].sort((a, b) => b.rarity - a.rarity || b.power - a.power)
  const poolChars: Character[] = []
  const take = (predicate: (item: Character) => boolean) => {
    ranked.forEach((item) => {
      if (poolChars.length >= 16 || poolChars.some((picked) => picked.id === item.id) || !predicate(item)) return
      poolChars.push(item)
    })
  }
  if (owned.length <= 16) poolChars.push(...owned)
  else {
    take(isCarry)
    take((item) => item.roles.includes('healer') || item.roles.includes('shielder'))
    take(() => true)
  }
  forEachCombination(poolChars, 4, consider)

  const teams = [...found.values()].sort((a, b) => b.score - a.score)
  return teams.length > 0 ? teams : [fallback]
}

function withRotations(teams: TeamPlan[], scene: string) {
  return teams.map((team) => ({ ...team, notes: rotationNotes(team.members, scene) }))
}

function overlaps(first: TeamPlan, second: TeamPlan) {
  const used = new Set(first.members.map((item) => item.id))
  return second.members.some((item) => used.has(item.id))
}

function lineupKey(first: TeamPlan, second: TeamPlan) {
  return `${teamKey(first.members)}::${teamKey(second.members)}`
}

const TOP_TEAM_COUNT = 3
const LINEUP_CANDIDATE_COUNT = 80
const MAX_SUBSTITUTES = 3

function memberIds(members: Character[]) {
  return members.map((item) => item.id)
}

function swappedMembers(base: Character[], other: Character[]) {
  const baseIds = new Set(memberIds(base))
  const otherIds = new Set(memberIds(other))
  const removed = base.filter((item) => !otherIds.has(item.id))
  const added = other.filter((item) => !baseIds.has(item.id))
  return { removed, added }
}

function addSubstitute(team: TeamPlan, slotId: string, replacement: Character) {
  const current = team.substitutes?.[slotId] ?? []
  if (current.some((item) => item.id === replacement.id) || team.members.some((item) => item.id === replacement.id)) {
    return team
  }
  return {
    ...team,
    substitutes: {
      ...team.substitutes,
      [slotId]: [...current, replacement]
        .sort((a, b) => b.rarity - a.rarity || b.power - a.power)
        .slice(0, MAX_SUBSTITUTES),
    },
  }
}

function lineupMembers(lineup: AbyssLineup) {
  return [...lineup.first.members, ...lineup.second.members]
}

function mergeLineupSubstitute(base: AbyssLineup, other: AbyssLineup) {
  const { removed, added } = swappedMembers(lineupMembers(base), lineupMembers(other))
  if (removed.length !== 1 || added.length !== 1) return null
  const slot = removed[0]
  const replacement = added[0]
  if (base.first.members.some((item) => item.id === slot.id)) {
    return { ...base, first: addSubstitute(base.first, slot.id, replacement) }
  }
  if (base.second.members.some((item) => item.id === slot.id)) {
    return { ...base, second: addSubstitute(base.second, slot.id, replacement) }
  }
  return null
}

function clusterLineups(lineups: AbyssLineup[], limit = TOP_TEAM_COUNT) {
  const groups: AbyssLineup[] = []
  lineups.forEach((lineup) => {
    const host = groups.find((group) => {
      const { removed, added } = swappedMembers(lineupMembers(group), lineupMembers(lineup))
      return removed.length <= 1 && added.length <= 1
    })
    if (!host) {
      if (groups.length < limit) groups.push(lineup)
      return
    }
    const merged = mergeLineupSubstitute(host, lineup)
    if (!merged) return
    const index = groups.indexOf(host)
    groups[index] = merged
  })
  return groups
}

function lineupRank(a: AbyssLineup, b: AbyssLineup) {
  return Number(b.viable) - Number(a.viable) || b.score - a.score
}

function pairLineups(firstTeams: TeamPlan[], secondTeams: TeamPlan[], limit = LINEUP_CANDIDATE_COUNT) {
  const found = new Map<string, AbyssLineup>()
  firstTeams.forEach((first) => {
    secondTeams.forEach((second) => {
      if (overlaps(first, second)) return
      const key = lineupKey(first, second)
      if (found.has(key)) return
      const lineup = {
        first,
        second,
        score: first.score + second.score,
        viable: first.viable && second.viable && first.members.length === 4 && second.members.length === 4,
      }
      if (found.size < limit) {
        found.set(key, lineup)
        return
      }
      const ranked = [...found.entries()].sort((a, b) => lineupRank(a[1], b[1]))
      const worst = ranked[ranked.length - 1]
      if (lineupRank(lineup, worst[1]) < 0) {
        found.delete(worst[0])
        found.set(key, lineup)
      }
    })
  })
  return [...found.values()].sort(lineupRank)
}

function planFloorTeams(
  ownedIds: string[],
  levels: CharacterLevels,
  floor: number,
  firstTemplates: Template[],
  secondTemplates: Template[],
  firstFits: (members: Character[]) => boolean,
  secondFits: (members: Character[]) => boolean,
  firstFallback: TeamPlan,
  secondFallback: TeamPlan,
  firstScene: string,
  secondScene: string,
): AbyssFloorPlan {
  const owned = teamRoster(ownedIds, levels)
  const first = listViableTeams(owned, firstTemplates, firstFits, firstFallback)
  const second = listViableTeams(owned, secondTemplates, secondFits, secondFallback)
  let lineups = pairLineups(first, second)
  if (lineups.length === 0) {
    const remain = owned.filter((item) => !firstFallback.members.some((member) => member.id === item.id))
    const secondFromRemain = listViableTeams(remain, secondTemplates, secondFits, secondFallback)
    lineups = pairLineups([firstFallback], secondFromRemain)
  }
  if (lineups.length === 0) {
    const remain = owned.filter((item) => !firstFallback.members.some((member) => member.id === item.id))
    const secondRemain = remain.length > 0 ? remain : owned
    const secondTeam = greedyTeam(
      secondRemain,
      new Set(),
      (item) => item.power,
      secondFallback.name,
      secondFallback.notes,
    )
    lineups = [
      {
        first: firstFallback,
        second: secondTeam,
        score: firstFallback.score + secondTeam.score,
        viable: false,
      },
    ]
  }
  lineups = clusterLineups(lineups).map((lineup) => ({
    ...lineup,
    first: withRotations([lineup.first], firstScene)[0],
    second: withRotations([lineup.second], secondScene)[0],
  }))
  const warnings: string[] = []
  if (owned.length < 8) warnings.push(`第${floor}层满星需要上下半各4人且不能重复。推荐只使用五星和常用四星，当前可用角色不足8人。`)
  if (!lineups.some((lineup) => lineup.viable)) warnings.push(`第${floor}层还没有凑齐上下半角色不重复的满星阵容。`)
  return { floor, lineups, warnings }
}

export function planAbyss(ownedIds: string[], levels: CharacterLevels = {}): AbyssPlan {
  const owned = teamRoster(ownedIds, levels)
  const unbuilt = ownedIds.filter((id) => {
    const character = CHARACTER_BY_ID[id]
    return Boolean(character) && isRecommendedForTeams(character) && levelOf(levels, id) < 60
  }).length
  const floor11 = planFloorTeams(
    ownedIds,
    levels,
    11,
    FLOOR11_FIRST,
    FLOOR11_SECOND,
    (members) => members.some((item) => item.element === 'cryo') && members.some((item) => item.element === 'electro'),
    (members) =>
      (members.some((item) => item.element === 'anemo') || members.some((item) => item.element === 'pyro' && item.roles.includes('dps'))) &&
      !members.some((item) => item.element === 'hydro' && item.roles.includes('dps')),
    greedyTeam(owned, new Set(), (item) => item.power + (item.element === 'cryo' ? 4 : 0) + (item.element === 'electro' ? 2 : 0), '第11层上半过渡队', ['当前勾选还组不出第11层上半的满星队伍。'], [(item) => item.element === 'cryo', (item) => item.element === 'electro']),
    greedyTeam(owned, new Set(), (item) => item.power + (item.element === 'anemo' ? 4 : 0) + (item.element === 'pyro' ? 2 : 0), '第11层下半过渡队', ['当前勾选还组不出第11层下半的满星队伍。'], [(item) => item.element === 'anemo' || (item.element === 'pyro' && item.roles.includes('dps'))]),
    '11-first',
    '11-second',
  )
  const floor12 = planFloorTeams(
    ownedIds,
    levels,
    12,
    FIRST_HALF,
    SECOND_HALF,
    (members) => hasCarry(members),
    (members) => members.some((item) => item.element === 'anemo') && members.some((item) => item.element === 'pyro' || item.element === 'electro'),
    greedyTeam(owned, new Set(), (item) => item.power + (item.element === 'cryo' ? 3 : 0), '第12层上半过渡队', ['当前勾选还组不出第12层上半的满星队伍。']),
    greedyTeam(owned, new Set(), (item) => item.power + (item.element === 'anemo' ? 4 : 0), '第12层下半过渡队', ['当前勾选还组不出第12层下半的满星队伍。']),
    '12-first',
    '12-second',
  )

  const warnings = [...floor11.warnings, ...floor12.warnings]
  if (unbuilt > 0) warnings.unshift(`已勾选的常用角色里有${unbuilt}名低于60级，深渊配队会优先使用已经培养的角色。`)
  return { floors: [floor11, floor12], warnings }
}

function theaterScore(character: Character, prefer: string[]) {
  let score = character.power + (character.rarity === 5 ? 4 : 0)
  prefer.forEach((tag) => {
    if (character.element === tag || character.tags.includes(tag) || character.weapon === '弓' && tag === 'bow' || character.weapon === '双手剑' && tag === 'claymore') {
      score += 4
    }
    if (tag === 'heal' && character.roles.includes('healer')) score += 5
    if (tag === 'shield' && character.roles.includes('shielder')) score += 5
    if (tag === 'plunge' && character.tags.includes('plunge')) score += 4
  })
  if (character.roles.includes('dps')) score += 2
  return score
}

function matchesPrefer(character: Character, prefer: string[]) {
  return prefer.some((tag) => {
    if (character.element === tag || character.tags.includes(tag)) return true
    if (tag === 'bow' && character.weapon === '弓') return true
    if (tag === 'claymore' && character.weapon === '双手剑') return true
    if (tag === 'heal' && character.roles.includes('healer')) return true
    if (tag === 'shield' && character.roles.includes('shielder')) return true
    if (tag === 'plunge' && character.tags.includes('plunge')) return true
    if (tag === 'atk' && character.tags.includes('atk')) return true
    return false
  })
}

const THEATER_PRIORITY_ACTS = ['第10幕', '第8幕', '第9幕', '第6幕', '第3幕']
const THEATER_BOSS_ACTS = new Set(['第3幕', '第6幕', '第8幕', '第10幕'])

function theaterRoster(eligible: Character[], levels: CharacterLevels) {
  const recommended = eligible.filter(isRecommendedForTeams)
  const built = recommended.filter((item) => levelOf(levels, item.id) >= 60)
  const pool = built.length >= 8 ? built : recommended
  if (pool.length >= 20) return pool
  const extras = eligible
    .filter((item) => !isRecommendedForTeams(item))
    .sort((a, b) => b.power - a.power || b.rarity - a.rarity)
  return [...pool, ...extras]
}

function theaterNeedsSustain(prefer: string[], boss: boolean) {
  return boss || prefer.includes('heal') || prefer.includes('shield')
}

function theaterTeamReady(members: Character[], prefer: string[], boss: boolean) {
  if (members.length !== 4 || !hasCarry(members)) return false
  if (carryOf(members).power < (boss ? 7 : 6)) return false
  if (members.filter((item) => item.roles.includes('dps')).length > 2) return false
  if (theaterNeedsSustain(prefer, boss) && !hasSustain(members)) return false
  const power = members.reduce((sum, item) => sum + item.power, 0)
  return power >= (boss ? 26 : 22)
}

function assignedTheaterScore(members: Character[], prefer: string[], boss: boolean, spend: boolean) {
  const preferHits = members.filter((item) => matchesPrefer(item, prefer)).length
  const power = members.reduce((sum, item) => sum + item.power, 0)
  const carryPower = members.length > 0 ? carryOf(members).power : 0
  if (spend) {
    return members.reduce((sum, item) => sum + theaterScore(item, prefer), 0) + preferHits * 8 + carryPower * 2 + (boss ? 4 : 0)
  }
  return preferHits * 12 + (hasCarry(members) ? 10 : 0) + (hasSustain(members) ? 8 : 0) + carryPower - power
}

function theaterCandidatePool(pool: Character[], prefer: string[], spend: boolean) {
  if (pool.length <= 18) return pool
  const ranked = [...pool].sort((a, b) => theaterScore(b, prefer) - theaterScore(a, prefer) || b.power - a.power)
  if (spend) return ranked.slice(0, 16)
  const picked: Character[] = []
  const take = (items: Character[]) => {
    items.forEach((item) => {
      if (picked.length >= 16 || picked.some((chosen) => chosen.id === item.id)) return
      picked.push(item)
    })
  }
  take([...pool].sort((a, b) => a.power - b.power || a.rarity - b.rarity))
  take(ranked.filter(isCarry))
  take(ranked.filter((item) => item.roles.includes('healer') || item.roles.includes('shielder')))
  take(ranked)
  return picked
}

function bestTheaterTeam(pool: Character[], prefer: string[], boss: boolean, spend: boolean): TeamPlan {
  if (pool.length === 0) {
    return { name: '人数不足', members: [], score: 0, notes: [], viable: false }
  }
  if (pool.length < 4) {
    return {
      name: '人数不足',
      members: pool,
      score: pool.reduce((sum, item) => sum + item.power, 0),
      notes: [],
      viable: false,
    }
  }

  const search = theaterCandidatePool(pool, prefer, spend)
  let best: Character[] = search.slice(0, 4)
  let bestScore = -Infinity
  let bestReady = false
  forEachCombination(search, 4, (chosen) => {
    const members = [...chosen]
    const ready = theaterTeamReady(members, prefer, boss)
    const score = assignedTheaterScore(members, prefer, boss, spend) + (ready ? 1000 : 0)
    if (Number(ready) > Number(bestReady) || (ready === bestReady && score > bestScore)) {
      best = members
      bestScore = score
      bestReady = ready
    }
  })
  const carry = carryOf(best)
  return {
    name: `${carry.name}队`,
    members: best,
    score: best.reduce((sum, item) => sum + item.power, 0),
    notes: [],
    viable: bestReady,
  }
}

function remainingVigor(vigor: Map<string, number>) {
  return [...vigor.values()].reduce((sum, value) => sum + value, 0)
}

function reserveForLaterActs(
  actIndex: number,
  roster: Character[],
  vigor: Map<string, number>,
) {
  const later = THEATER.acts.slice(actIndex + 1)
  const laterPriority = THEATER_PRIORITY_ACTS.filter((name) => later.some((act) => act.name === name))
  const total = remainingVigor(vigor)
  const priorityNeed = laterPriority.length * 4
  let budget = Math.min(priorityNeed, Math.max(0, total - 4))
  const reserved = new Map<string, number>()

  laterPriority.forEach((name) => {
    if (budget <= 0) return
    const act = THEATER.acts.find((item) => item.name === name)
    if (!act) return
    const available = roster.filter((item) => (vigor.get(item.id) ?? 0) > (reserved.get(item.id) ?? 0))
    const team = bestTheaterTeam(available, act.prefer, true, true)
    team.members.slice(0, Math.min(4, budget)).forEach((member) => {
      reserved.set(member.id, (reserved.get(member.id) ?? 0) + 1)
      budget -= 1
    })
  })
  return reserved
}

function usableWithReserve(
  roster: Character[],
  vigor: Map<string, number>,
  reserved: Map<string, number>,
  allowReserved: boolean,
) {
  const usable = roster.filter((item) => (vigor.get(item.id) ?? 0) > (reserved.get(item.id) ?? 0))
  if (usable.length >= 4 || !allowReserved) return usable
  const relaxed = [...usable]
  const blocked = roster
    .filter((item) => (vigor.get(item.id) ?? 0) > 0 && !relaxed.some((chosen) => chosen.id === item.id))
    .sort((a, b) => a.power - b.power || a.rarity - b.rarity)
  blocked.forEach((item) => {
    if (relaxed.length >= 4) return
    relaxed.push(item)
  })
  return relaxed
}

type BlessingId = 'vaporize' | 'pyro-crystal' | 'hydro-crystal'

const BLESSING_NAME: Record<BlessingId, string> = {
  vaporize: '蒸发',
  'pyro-crystal': '火晶',
  'hydro-crystal': '水晶',
}

function teamReaction(members: Character[]): BlessingId | null {
  if (members.length === 0) return null
  const elements = new Set(members.map((item) => item.element))
  const lunar = members.some((item) => ['zibai', 'linnea', 'columbina'].includes(item.id))
  if (lunar && elements.has('hydro') && elements.has('geo')) return 'hydro-crystal'
  if (elements.has('pyro') && elements.has('hydro')) return 'vaporize'
  if (elements.has('hydro') && elements.has('geo')) return 'hydro-crystal'
  if (elements.has('pyro') && elements.has('geo')) return 'pyro-crystal'
  if (elements.has('pyro')) return 'vaporize'
  if (elements.has('hydro')) return 'vaporize'
  return 'hydro-crystal'
}

function chooseBranch(reaction: BlessingId, members: Character[]) {
  const carry = members.length > 0 ? carryOf(members) : null
  if (reaction === 'vaporize') return carry?.element === 'hydro' ? 'hydro' : 'pyro'
  if (reaction === 'hydro-crystal') {
    return members.some((item) => item.roles.includes('healer')) ? 'heal' : 'strike'
  }
  return members.some((item) => item.roles.includes('dps')) ? 'attack' : 'strike'
}

function upgradeStep(reaction: BlessingId, level: number, branch: string) {
  if (reaction === 'vaporize') {
    if (level === 0) return '蒸发·原态'
    if (level === 1) return branch === 'hydro' ? '蒸发·初阶浪涌' : '蒸发·初阶炽燃'
    if (level === 2) return '蒸发·进阶'
    return '蒸发·极限原态'
  }
  if (reaction === 'hydro-crystal') {
    if (level === 0) return '水晶·原态'
    if (level === 1) return branch === 'heal' ? '水晶·初阶涧石' : '水晶·初阶岩袭'
    if (level === 2) return '水晶·进阶'
    return branch === 'heal' ? '水晶·极限坚汛' : '水晶·极限攻岩'
  }
  if (level === 0) return '火晶·原态'
  if (level === 1) return branch === 'attack' ? '火晶·初阶磐轰' : '火晶·初阶岩破'
  if (level === 2) return '火晶·进阶'
  return branch === 'attack' ? '火晶·极限毅力' : '火晶·极限碎岩'
}

function blessingHint(
  members: Character[],
  reaction: BlessingId | null,
  step: string | null,
  alreadyMax: boolean,
) {
  if (members.length === 0) return '这一幕没有可上场角色，先补足人数再考虑祝福。'
  if (!reaction) return '这一幕先保证能通关，再按后面几幕的队伍升级反应。'
  const name = BLESSING_NAME[reaction]
  const trigger =
    reaction === 'vaporize'
      ? '先挂上另一种元素，再让主C触发蒸发。'
      : reaction === 'hydro-crystal'
        ? '打出水岩结晶或月结晶后，记得捡起晶片。'
        : '打出火岩结晶后，记得捡起晶片。'
  if (alreadyMax) return `本幕吃${name}。这条已经升满，不用再升。${trigger}`
  return `本幕上场前升级${name}：${step}。${trigger}`
}

function planActBlessings(acts: { name: string; members: Character[] }[]) {
  const levels: Record<BlessingId, number> = {
    vaporize: 1,
    'pyro-crystal': 1,
    'hydro-crystal': 1,
  }
  const branches: Partial<Record<BlessingId, string>> = {}
  const steps = ['开幕先把蒸发、火晶、水晶的原态各点1级。']

  const hints = acts.map((act) => {
    const reaction = teamReaction(act.members)
    if (!reaction || act.members.length === 0) {
      return blessingHint(act.members, reaction, null, false)
    }
    if (levels[reaction] >= 4) {
      return blessingHint(act.members, reaction, null, true)
    }
    const branch = branches[reaction] ?? chooseBranch(reaction, act.members)
    if (levels[reaction] === 1) branches[reaction] = branch
    const step = upgradeStep(reaction, levels[reaction], branch)
    levels[reaction] += 1
    steps.push(`${act.name}上场前：${step}`)
    return blessingHint(act.members, reaction, step, false)
  })

  return {
    advice: {
      opening: '先按每一幕分配的角色升级对应反应。开幕三条祝福都先点到原态，之后每幕上场前，优先升级这一幕队伍能打出的那条。分支在第一次升到初阶时按该幕主C锁定。',
      steps,
    } satisfies TheaterBlessingAdvice,
    hints,
  }
}

function staminaNote(
  members: Character[],
  vigor: Map<string, number>,
  reserved: Map<string, number>,
  roster: Character[],
) {
  if (members.length === 0) return '这一幕已经没有剩余活力可用的角色。'
  const after = members.map((member) => `${member.name}剩${vigor.get(member.id) ?? 0}点`)
  const saved = roster
    .filter((item) => (reserved.get(item.id) ?? 0) > 0 && (vigor.get(item.id) ?? 0) > 0)
    .sort((a, b) => b.power - a.power)
    .slice(0, 6)
    .map((item) => item.name)
  const usedUp = members.filter((member) => (vigor.get(member.id) ?? 0) === 0).map((member) => member.name)
  const parts = [`本幕出战后：${after.join('、')}。`]
  if (usedUp.length > 0) parts.push(`${usedUp.join('、')}的活力已经用完。`)
  if (saved.length > 0) parts.push(`后面首领幕先留着：${saved.join('、')}。`)
  return parts.join('')
}

export function planTheater(ownedIds: string[], useOpeningTrials: boolean, levels: CharacterLevels = {}): TheaterPlan {
  const owned = ownedSet(ownedIds)
  const guestSet = new Set(THEATER.guests)
  const openingSet = new Set(THEATER.opening)
  const eligible = Object.values(CHARACTER_BY_ID).filter((item) => {
    const elementOk = (THEATER.elements as readonly string[]).includes(item.element)
    const guestOk = guestSet.has(item.id)
    const openingTrial = useOpeningTrials && openingSet.has(item.id)
    return (owned.has(item.id) && (elementOk || guestOk)) || openingTrial
  }).map((item) => withLevel(item, levels, useOpeningTrials && openingSet.has(item.id) && !owned.has(item.id)))
  const ownedEligible = eligible.filter((item) => owned.has(item.id))
  const missingOpening = THEATER.opening.filter((id) => !owned.has(id)).map((id) => CHARACTER_BY_ID[id])
  const warnings: string[] = []
  const roster = theaterRoster(eligible, levels)

  if (ownedEligible.length < 8) warnings.push('简单难度至少需要8名符合条件的角色。开幕试用可以补足开幕位，但不能代替整队人数。')
  if (ownedEligible.length < 16) warnings.push('困难难度需要16名角色。当前可用人数还不够冲更高难度。')
  if (ownedEligible.length < 22) warnings.push('幻想真境的月谕满星通常要准备22名以上角色，并给每人留出轮换。')
  if (roster.length * 2 < 40) {
    warnings.push(`每位角色只有2点活力，10幕共要上场40人次。当前可分配角色只有${roster.length}人，后面几幕可能凑不齐4人。`)
  }
  const unbuilt = ownedEligible.filter((item) => levelOf(levels, item.id) < 60)
  if (unbuilt.length > 0) {
    warnings.push(`有${unbuilt.length}名可上场角色低于60级，配队会优先使用已经培养的角色。`)
  }

  const vigor = new Map(roster.map((item) => [item.id, 2]))
  const assigned = THEATER.acts.map((act, actIndex) => {
    const boss = THEATER_BOSS_ACTS.has(act.name)
    const priority = THEATER_PRIORITY_ACTS.includes(act.name)
    const reserved = reserveForLaterActs(actIndex, roster, vigor)
    const usable = usableWithReserve(roster, vigor, reserved, priority)
    const team = bestTheaterTeam(usable, act.prefer, boss || priority, priority)
    team.members.forEach((member) => {
      vigor.set(member.id, Math.max(0, (vigor.get(member.id) ?? 0) - 1))
    })
    const notes = rotationNotes(team.members, act.name)
    if (!priority) notes.unshift('这一幕先用还能上场的较弱角色，把强力角色留给后面的首领幕。')
    if (team.members.length < 4) notes.push('剩余活力不够4人，先列出目前还能上场的角色。')
    return {
      name: act.name,
      boss: act.boss,
      tip: act.tip,
      team: { ...team, notes },
      staminaNote: staminaNote(team.members, vigor, reserved, roster),
    }
  })

  const blessings = planActBlessings(assigned.map((act) => ({ name: act.name, members: act.team.members })))
  const acts = assigned.map((act, index) => ({
    name: act.name,
    boss: act.boss,
    tip: act.tip,
    teams: [act.team],
    staminaNote: act.staminaNote,
    blessingHint: blessings.hints[index],
  }))

  const overused = roster.filter((item) => (vigor.get(item.id) ?? 0) < 0)
  if (overused.length > 0) warnings.push('有角色被分配超过2次，请重新生成。')
  if (acts.some((act) => !act.teams[0]?.viable)) {
    warnings.push('有的幕次还凑不齐能打满星的4人队，通常是可上场角色或剩余活力不够。')
  }

  return { eligible, ownedEligible, missingOpening, acts, warnings, blessings: blessings.advice }
}

export function recommendPulls(ownedIds: string[]): PullAdvice[] {
  const owned = ownedSet(ownedIds)
  const ownedChars = ownedIds.map((id) => CHARACTER_BY_ID[id]).filter(Boolean)
  const anemoDps = ownedChars.some((item) => item.element === 'anemo' && item.roles.includes('dps'))
  const pyroSupport = ownedChars.some((item) => item.element === 'pyro' && (item.roles.includes('support') || item.roles.includes('shielder') || item.roles.includes('healer')))
  const theaterPyro = ownedChars.filter((item) => item.element === 'pyro').length

  return [
    {
      id: 'varka',
      name: '法尔伽',
      owned: owned.has('varka'),
      priority: owned.has('varka') ? '已经持有' : anemoDps ? '可以观望' : '建议抽取',
      reason: owned.has('varka')
        ? '已经持有。第11层风伤和第12层下半都能继续用他。'
        : anemoDps
          ? '你已有风系主C。法尔伽仍能加强第11层风伤和第12层下半，但不是唯一选择。'
          : '第11层有风伤加成，第12层下半也吃场上风伤。当前勾选里缺少风系主C，法尔伽能补上这个空位。',
    },
    {
      id: 'nicole',
      name: '尼可',
      owned: owned.has('nicole'),
      priority: owned.has('nicole') ? '已经持有' : pyroSupport && theaterPyro >= 3 ? '可以观望' : '建议抽取',
      reason: owned.has('nicole')
        ? '已经持有。她能给火队提供攻击和护盾，剧诗第10幕也用得上。'
        : pyroSupport && theaterPyro >= 3
          ? '你已有火系辅助，剧诗火元素人数也还够。尼可是补强，不是刚需。'
          : '尼可是火系辅助兼护盾，能补深渊火队，也能用于本期剧诗的火元素幕次。',
    },
  ]
}
