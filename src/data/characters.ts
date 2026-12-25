export type Element = 'pyro' | 'hydro' | 'anemo' | 'electro' | 'dendro' | 'cryo' | 'geo'

export type Role = 'dps' | 'subdps' | 'support' | 'healer' | 'shielder'

export interface Character {
  id: string
  name: string
  element: Element
  rarity: 4 | 5
  weapon: string
  roles: Role[]
  power: number
  tags: string[]
  icon: string
}

export const ELEMENTS: { id: Element; name: string; color: string }[] = [
  { id: 'pyro', name: '火', color: '#ef7a45' },
  { id: 'hydro', name: '水', color: '#4aa3e0' },
  { id: 'anemo', name: '风', color: '#3cb8a0' },
  { id: 'electro', name: '雷', color: '#b07ad6' },
  { id: 'dendro', name: '草', color: '#8fbf3f' },
  { id: 'cryo', name: '冰', color: '#7ec8e3' },
  { id: 'geo', name: '岩', color: '#d4a017' },
]

function c(
  id: string,
  name: string,
  element: Element,
  rarity: 4 | 5,
  weapon: string,
  roles: Role[],
  power: number,
  tags: string[],
  icon: string,
): Character {
  return { id, name, element, rarity, weapon, roles, power, tags, icon }
}

export const CHARACTERS: Character[] = [
  c('traveler-pyro', '旅行者（火）', 'pyro', 5, '单手剑', ['subdps', 'support'], 4, ['pyro'], 'PlayerBoy'),
  c('diluc', '迪卢克', 'pyro', 5, '双手剑', ['dps'], 6, ['pyro', 'claymore'], 'Diluc'),
  c('amber', '安柏', 'pyro', 4, '弓', ['subdps'], 3, ['pyro', 'bow'], 'Ambor'),
  c('xiangling', '香菱', 'pyro', 4, '长柄武器', ['subdps'], 8, ['pyro', 'offield'], 'Xiangling'),
  c('klee', '可莉', 'pyro', 5, '法器', ['dps'], 6, ['pyro'], 'Klee'),
  c('bennett', '班尼特', 'pyro', 4, '单手剑', ['healer', 'support'], 9, ['pyro', 'heal', 'atk'], 'Bennett'),
  c('xinyan', '辛焱', 'pyro', 4, '双手剑', ['shielder'], 3, ['pyro', 'shield', 'claymore'], 'Xinyan'),
  c('hutao', '胡桃', 'pyro', 5, '长柄武器', ['dps'], 8, ['pyro'], 'Hutao'),
  c('yanfei', '烟绯', 'pyro', 4, '法器', ['dps'], 5, ['pyro'], 'Feiyan'),
  c('yoimiya', '宵宫', 'pyro', 5, '弓', ['dps'], 6, ['pyro', 'bow'], 'Yoimiya'),
  c('thoma', '托马', 'pyro', 4, '长柄武器', ['shielder', 'support'], 5, ['pyro', 'shield'], 'Tohma'),
  c('dehya', '迪希雅', 'pyro', 5, '双手剑', ['support', 'subdps'], 5, ['pyro', 'claymore'], 'Dehya'),
  c('lyney', '林尼', 'pyro', 5, '弓', ['dps'], 7, ['pyro', 'bow', 'pneuma'], 'Liney'),
  c('chevreuse', '夏沃蕾', 'pyro', 4, '长柄武器', ['support', 'healer'], 8, ['pyro', 'heal', 'overload'], 'Chevreuse'),
  c('gaming', '嘉明', 'pyro', 4, '双手剑', ['dps'], 6, ['pyro', 'claymore', 'plunge'], 'Gaming'),
  c('arlecchino', '阿蕾奇诺', 'pyro', 5, '长柄武器', ['dps'], 9, ['pyro'], 'Arlecchino'),
  c('mavuika', '玛薇卡', 'pyro', 5, '双手剑', ['dps', 'subdps'], 10, ['pyro', 'claymore'], 'Mavuika'),
  c('durin', '杜林', 'pyro', 5, '单手剑', ['subdps', 'support'], 8, ['pyro', 'offield'], 'Durin'),
  c('nicole', '尼可', 'pyro', 5, '法器', ['support', 'shielder'], 8, ['pyro', 'shield', 'atk'], 'Nicole'),

  c('traveler-hydro', '旅行者（水）', 'hydro', 5, '单手剑', ['subdps', 'support'], 4, ['hydro'], 'PlayerBoy'),
  c('barbara', '芭芭拉', 'hydro', 4, '法器', ['healer'], 4, ['hydro', 'heal'], 'Barbara'),
  c('xingqiu', '行秋', 'hydro', 4, '单手剑', ['subdps'], 8, ['hydro', 'offield'], 'Xingqiu'),
  c('mona', '莫娜', 'hydro', 5, '法器', ['support', 'subdps'], 7, ['hydro'], 'Mona'),
  c('tartaglia', '达达利亚', 'hydro', 5, '弓', ['dps'], 7, ['hydro', 'bow'], 'Tartaglia'),
  c('kokomi', '珊瑚宫心海', 'hydro', 5, '法器', ['healer', 'support'], 7, ['hydro', 'heal'], 'Kokomi'),
  c('ayato', '神里绫人', 'hydro', 5, '单手剑', ['dps'], 7, ['hydro'], 'Ayato'),
  c('yelan', '夜兰', 'hydro', 5, '弓', ['subdps'], 8, ['hydro', 'offield', 'bow'], 'Yelan'),
  c('candace', '坎蒂丝', 'hydro', 4, '长柄武器', ['support'], 4, ['hydro'], 'Candace'),
  c('nilou', '妮露', 'hydro', 5, '单手剑', ['dps', 'support'], 7, ['hydro', 'bloom'], 'Nilou'),
  c('neuvillette', '那维莱特', 'hydro', 5, '法器', ['dps'], 9, ['hydro', 'pneuma'], 'Neuvillette'),
  c('furina', '芙宁娜', 'hydro', 5, '单手剑', ['subdps', 'support', 'healer'], 9, ['hydro', 'offield', 'heal', 'ousia', 'pneuma'], 'Furina'),
  c('sigewinne', '希格雯', 'hydro', 5, '弓', ['healer'], 6, ['hydro', 'heal', 'bow'], 'Sigewinne'),
  c('mualani', '玛拉妮', 'hydro', 5, '法器', ['dps'], 8, ['hydro'], 'Mualani'),
  c('dahlia', '塔利雅', 'hydro', 4, '单手剑', ['shielder', 'support'], 5, ['hydro', 'shield'], 'Dahlia'),
  c('aino', '爱诺', 'hydro', 4, '双手剑', ['subdps', 'support'], 6, ['hydro', 'claymore'], 'Aino'),
  c('columbina', '哥伦比娅', 'hydro', 5, '法器', ['support', 'subdps', 'healer'], 10, ['hydro', 'heal', 'lunar'], 'Columbina'),
  c('vodyanitsa', '沃雅妮莎', 'hydro', 5, '法器', ['healer', 'support'], 8, ['hydro', 'heal', 'stellar'], 'Vodyanitsa'),

  c('traveler-anemo', '旅行者（风）', 'anemo', 5, '单手剑', ['support'], 4, ['anemo', 'swirl'], 'PlayerBoy'),
  c('jean', '琴', 'anemo', 5, '单手剑', ['healer', 'support'], 6, ['anemo', 'heal', 'swirl'], 'Qin'),
  c('venti', '温迪', 'anemo', 5, '弓', ['support', 'subdps'], 7, ['anemo', 'swirl', 'group', 'bow'], 'Venti'),
  c('sucrose', '砂糖', 'anemo', 4, '法器', ['support'], 8, ['anemo', 'swirl', 'group'], 'Sucrose'),
  c('xiao', '魈', 'anemo', 5, '长柄武器', ['dps'], 7, ['anemo', 'plunge'], 'Xiao'),
  c('kazuha', '枫原万叶', 'anemo', 5, '单手剑', ['support', 'subdps'], 8, ['anemo', 'swirl', 'group'], 'Kazuha'),
  c('sayu', '早柚', 'anemo', 4, '双手剑', ['healer', 'support'], 4, ['anemo', 'heal', 'swirl', 'claymore'], 'Sayu'),
  c('heizou', '鹿野院平藏', 'anemo', 4, '法器', ['dps'], 5, ['anemo', 'swirl'], 'Heizo'),
  c('wanderer', '流浪者', 'anemo', 5, '法器', ['dps'], 7, ['anemo'], 'Wanderer'),
  c('faruzan', '珐露珊', 'anemo', 4, '弓', ['support'], 7, ['anemo', 'bow'], 'Faruzan'),
  c('lynette', '琳妮特', 'anemo', 4, '单手剑', ['support', 'subdps'], 5, ['anemo', 'swirl'], 'Linette'),
  c('xianyun', '闲云', 'anemo', 5, '法器', ['healer', 'support'], 7, ['anemo', 'heal', 'plunge'], 'Liuyun'),
  c('chasca', '恰斯卡', 'anemo', 5, '弓', ['dps'], 8, ['anemo', 'bow'], 'Chasca'),
  c('lanyan', '蓝砚', 'anemo', 4, '法器', ['shielder', 'support'], 6, ['anemo', 'shield', 'swirl'], 'Lanyan'),
  c('mizuki', '梦见月瑞希', 'anemo', 5, '法器', ['dps', 'healer'], 7, ['anemo', 'heal', 'stellar-swirl'], 'Mizuki'),
  c('ifa', '伊法', 'anemo', 4, '法器', ['healer', 'support'], 5, ['anemo', 'heal', 'swirl'], 'Ifa'),
  c('jahoda', '雅珂达', 'anemo', 4, '弓', ['healer', 'support'], 5, ['anemo', 'heal', 'bow'], 'Jahoda'),
  c('varka', '法尔伽', 'anemo', 5, '双手剑', ['dps'], 9, ['anemo', 'claymore'], 'Varka'),
  c('prune', '布伦妮', 'anemo', 4, '法器', ['support'], 6, ['anemo', 'swirl'], 'Prune'),
  c('vesna', '薇斯纳', 'anemo', 5, '单手剑', ['dps'], 8, ['anemo', 'stellar-swirl'], 'Vesna'),

  c('traveler-electro', '旅行者（雷）', 'electro', 5, '单手剑', ['support', 'subdps'], 4, ['electro'], 'PlayerBoy'),
  c('lisa', '丽莎', 'electro', 4, '法器', ['subdps'], 3, ['electro'], 'Lisa'),
  c('razor', '雷泽', 'electro', 4, '双手剑', ['dps'], 4, ['electro', 'claymore'], 'Razor'),
  c('beidou', '北斗', 'electro', 4, '双手剑', ['subdps', 'shielder'], 6, ['electro', 'shield', 'claymore'], 'Beidou'),
  c('fischl', '菲谢尔', 'electro', 4, '弓', ['subdps'], 7, ['electro', 'offield', 'bow'], 'Fischl'),
  c('keqing', '刻晴', 'electro', 5, '单手剑', ['dps'], 6, ['electro'], 'Keqing'),
  c('raiden', '雷电将军', 'electro', 5, '长柄武器', ['dps', 'subdps', 'support'], 8, ['electro'], 'Shougun'),
  c('sara', '九条裟罗', 'electro', 4, '弓', ['support'], 6, ['electro', 'bow', 'atk'], 'Sara'),
  c('yae', '八重神子', 'electro', 5, '法器', ['subdps'], 8, ['electro', 'offield'], 'Yae'),
  c('kuki', '久岐忍', 'electro', 4, '单手剑', ['healer', 'subdps'], 7, ['electro', 'heal'], 'Shinobu'),
  c('dori', '多莉', 'electro', 4, '双手剑', ['healer'], 4, ['electro', 'heal', 'claymore'], 'Dori'),
  c('cyno', '赛诺', 'electro', 5, '长柄武器', ['dps'], 7, ['electro'], 'Cyno'),
  c('sethos', '赛索斯', 'electro', 4, '弓', ['dps'], 5, ['electro', 'bow'], 'Sethos'),
  c('clorinde', '克洛琳德', 'electro', 5, '单手剑', ['dps'], 8, ['electro'], 'Clorinde'),
  c('ororon', '欧洛伦', 'electro', 4, '弓', ['subdps', 'support'], 6, ['electro', 'bow'], 'Olorun'),
  c('iansan', '伊安珊', 'electro', 4, '长柄武器', ['support', 'healer'], 8, ['electro', 'heal', 'atk'], 'Iansan'),
  c('varesa', '瓦雷莎', 'electro', 5, '法器', ['dps'], 8, ['electro', 'plunge'], 'Varesa'),
  c('ineffa', '伊涅芙', 'electro', 5, '长柄武器', ['subdps', 'shielder'], 8, ['electro', 'shield', 'lunar'], 'Ineffa'),
  c('flins', '菲林斯', 'electro', 5, '长柄武器', ['dps'], 8, ['electro', 'lunar'], 'Flins'),
  c('alyosha', '阿罗夏', 'electro', 4, '长柄武器', ['healer', 'support'], 6, ['electro', 'heal'], 'Alyosha'),
  c('mitya', '米提亚', 'electro', 5, '法器', ['dps', 'subdps'], 8, ['electro', 'stellar-conduct'], 'Mitya'),
  c('valeriy', '瓦列里', 'electro', 4, '单手剑', ['shielder', 'support'], 6, ['electro', 'shield'], 'Valeriy'),
  c('danica', '达妮卡', 'electro', 5, '双手剑', ['support', 'shielder', 'subdps'], 8, ['electro', 'shield', 'stellar-conduct', 'claymore'], 'Danica'),

  c('traveler-dendro', '旅行者（草）', 'dendro', 5, '单手剑', ['support', 'subdps'], 5, ['dendro'], 'PlayerBoy'),
  c('collei', '柯莱', 'dendro', 4, '弓', ['subdps'], 4, ['dendro', 'bow'], 'Collei'),
  c('tighnari', '提纳里', 'dendro', 5, '弓', ['dps'], 7, ['dendro', 'bow'], 'Tighnari'),
  c('nahida', '纳西妲', 'dendro', 5, '法器', ['support', 'subdps'], 9, ['dendro'], 'Nahida'),
  c('yaoyao', '瑶瑶', 'dendro', 4, '长柄武器', ['healer'], 6, ['dendro', 'heal'], 'Yaoyao'),
  c('alhaitham', '艾尔海森', 'dendro', 5, '单手剑', ['dps'], 8, ['dendro'], 'Alhatham'),
  c('kaveh', '卡维', 'dendro', 4, '双手剑', ['dps'], 5, ['dendro', 'claymore', 'bloom'], 'Kaveh'),
  c('baizhu', '白术', 'dendro', 5, '法器', ['healer', 'shielder'], 7, ['dendro', 'heal', 'shield'], 'Baizhuer'),
  c('kirara', '绮良良', 'dendro', 4, '单手剑', ['shielder'], 5, ['dendro', 'shield'], 'Momoka'),
  c('emilie', '艾梅莉埃', 'dendro', 5, '长柄武器', ['subdps'], 7, ['dendro', 'offield'], 'Emilie'),
  c('kinich', '基尼奇', 'dendro', 5, '双手剑', ['dps'], 8, ['dendro', 'claymore'], 'Kinich'),
  c('lauma', '菈乌玛', 'dendro', 5, '法器', ['support', 'healer'], 8, ['dendro', 'heal', 'lunar'], 'Lauma'),
  c('nefer', '奈芙尔', 'dendro', 5, '法器', ['dps'], 8, ['dendro', 'lunar'], 'Nefer'),

  c('traveler-cryo', '旅行者（冰）', 'cryo', 5, '单手剑', ['dps', 'support'], 6, ['cryo', 'stellar-conduct', 'stellar-swirl'], 'PlayerBoy'),
  c('kaeya', '凯亚', 'cryo', 4, '单手剑', ['subdps'], 4, ['cryo'], 'Kaeya'),
  c('qiqi', '七七', 'cryo', 5, '单手剑', ['healer'], 5, ['cryo', 'heal'], 'Qiqi'),
  c('chongyun', '重云', 'cryo', 4, '双手剑', ['support', 'subdps'], 4, ['cryo', 'claymore'], 'Chongyun'),
  c('diona', '迪奥娜', 'cryo', 4, '弓', ['healer', 'shielder'], 6, ['cryo', 'heal', 'shield', 'bow'], 'Diona'),
  c('ganyu', '甘雨', 'cryo', 5, '弓', ['dps', 'subdps'], 7, ['cryo', 'bow'], 'Ganyu'),
  c('rosaria', '罗莎莉亚', 'cryo', 4, '长柄武器', ['subdps', 'support'], 6, ['cryo'], 'Rosaria'),
  c('eula', '优菈', 'cryo', 5, '双手剑', ['dps'], 6, ['cryo', 'claymore'], 'Eula'),
  c('ayaka', '神里绫华', 'cryo', 5, '单手剑', ['dps'], 7, ['cryo'], 'Ayaka'),
  c('aloy', '埃洛伊', 'cryo', 5, '弓', ['subdps'], 3, ['cryo', 'bow'], 'Aloy'),
  c('shenhe', '申鹤', 'cryo', 5, '长柄武器', ['support'], 7, ['cryo'], 'Shenhe'),
  c('layla', '莱依拉', 'cryo', 4, '单手剑', ['shielder'], 6, ['cryo', 'shield'], 'Layla'),
  c('mika', '米卡', 'cryo', 4, '长柄武器', ['healer', 'support'], 4, ['cryo', 'heal'], 'Mika'),
  c('freminet', '菲米尼', 'cryo', 4, '双手剑', ['dps'], 4, ['cryo', 'claymore'], 'Freminet'),
  c('wriothesley', '莱欧斯利', 'cryo', 5, '法器', ['dps'], 7, ['cryo'], 'Wriothesley'),
  c('charlotte', '夏洛蒂', 'cryo', 4, '法器', ['healer'], 5, ['cryo', 'heal'], 'Charlotte'),
  c('citlali', '茜特菈莉', 'cryo', 5, '法器', ['shielder', 'support'], 8, ['cryo', 'shield'], 'Citlali'),
  c('escoffier', '爱可菲', 'cryo', 5, '长柄武器', ['healer', 'support', 'subdps'], 8, ['cryo', 'heal'], 'Escoffier'),
  c('skirk', '丝柯克', 'cryo', 5, '单手剑', ['dps'], 9, ['cryo'], 'SkirkNew'),
  c('lohen', '洛恩', 'cryo', 5, '长柄武器', ['dps'], 8, ['cryo'], 'Lohen'),
  c('sandrone', '桑多涅', 'cryo', 5, '双手剑', ['dps'], 8, ['cryo', 'stellar-conduct', 'claymore'], 'MarionetteNew'),
  c('odette', '奥黛塔', 'cryo', 5, '单手剑', ['support', 'subdps'], 8, ['cryo', 'stellar-conduct', 'stellar-swirl'], 'Odette'),
  c('anastasya', '安娜丝塔夏', 'cryo', 5, '弓', ['dps', 'support'], 10, ['cryo', 'bow', 'stellar-conduct', 'stellar-swirl'], 'Anastasya'),

  c('traveler-geo', '旅行者（岩）', 'geo', 5, '单手剑', ['support'], 4, ['geo'], 'PlayerBoy'),
  c('ningguang', '凝光', 'geo', 4, '法器', ['dps'], 5, ['geo'], 'Ningguang'),
  c('noelle', '诺艾尔', 'geo', 4, '双手剑', ['dps', 'healer', 'shielder'], 5, ['geo', 'heal', 'shield', 'claymore'], 'Noel'),
  c('zhongli', '钟离', 'geo', 5, '长柄武器', ['shielder', 'support'], 8, ['geo', 'shield'], 'Zhongli'),
  c('albedo', '阿贝多', 'geo', 5, '单手剑', ['subdps'], 6, ['geo', 'offield'], 'Albedo'),
  c('gorou', '五郎', 'geo', 4, '弓', ['support', 'healer'], 6, ['geo', 'bow'], 'Gorou'),
  c('itto', '荒泷一斗', 'geo', 5, '双手剑', ['dps'], 7, ['geo', 'claymore'], 'Itto'),
  c('yunjin', '云堇', 'geo', 4, '长柄武器', ['support'], 5, ['geo'], 'Yunjin'),
  c('navia', '娜维娅', 'geo', 5, '双手剑', ['dps'], 8, ['geo', 'claymore', 'ousia'], 'Navia'),
  c('chiori', '千织', 'geo', 5, '单手剑', ['subdps'], 7, ['geo', 'offield'], 'Chiori'),
  c('kachina', '卡齐娜', 'geo', 4, '长柄武器', ['support'], 5, ['geo'], 'Kachina'),
  c('xilonen', '希诺宁', 'geo', 5, '单手剑', ['support', 'healer'], 8, ['geo', 'heal'], 'Xilonen'),
  c('zibai', '兹白', 'geo', 5, '单手剑', ['dps'], 9, ['geo', 'lunar'], 'Zibai'),
  c('illuga', '叶洛亚', 'geo', 4, '长柄武器', ['support'], 7, ['geo', 'lunar'], 'Illuga'),
  c('linnea', '莉奈娅', 'geo', 5, '弓', ['support', 'healer', 'subdps'], 9, ['geo', 'heal', 'bow', 'lunar'], 'Linnea'),
]

export const CHARACTER_BY_ID = Object.fromEntries(CHARACTERS.map((item) => [item.id, item])) as Record<string, Character>

export const COMMON_FOUR_STAR_IDS = new Set([
  'xiangling',
  'bennett',
  'thoma',
  'chevreuse',
  'gaming',
  'barbara',
  'xingqiu',
  'dahlia',
  'aino',
  'sucrose',
  'faruzan',
  'lanyan',
  'prune',
  'beidou',
  'fischl',
  'sara',
  'kuki',
  'ororon',
  'iansan',
  'alyosha',
  'valeriy',
  'collei',
  'yaoyao',
  'kirara',
  'diona',
  'rosaria',
  'layla',
  'charlotte',
  'gorou',
  'yunjin',
  'kachina',
  'illuga',
])

export function isRecommendedForTeams(character: Character) {
  return character.rarity === 5 || COMMON_FOUR_STAR_IDS.has(character.id)
}

export function iconUrl(icon: string) {
  return `https://enka.network/ui/UI_AvatarIcon_${icon}.png`
}
