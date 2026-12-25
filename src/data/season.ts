export const BANNERS = {
  current: {
    title: '本期抽取的五星角色',
    period: '7.3 第一期 · 2026年12月16日版本更新后 至 2027年1月5日 17:59',
    characters: [
      { id: 'anastasya', label: '角色活动祈愿' },
      { id: 'danica', label: '角色活动祈愿-2' },
    ],
  },
  previous: {
    title: '上期抽取的五星角色',
    period: '7.2 第二期 · 2026年11月24日 18:00 至 12月15日 14:59',
    characters: [
      { id: 'zibai', label: '角色活动祈愿' },
      { id: 'linnea', label: '角色活动祈愿-2' },
      { id: 'mualani', label: '集录祈愿' },
      { id: 'kinich', label: '集录祈愿' },
      { id: 'xilonen', label: '集录祈愿' },
      { id: 'chasca', label: '集录祈愿' },
      { id: 'varesa', label: '集录祈愿' },
    ],
  },
  next: {
    title: '下期可能抽取的五星角色',
    period: '7.3 第二期 · 2027年1月5日 18:00 至 1月26日 14:59',
    characters: [
      { id: 'nicole', label: '角色活动祈愿' },
      { id: 'varka', label: '角色活动祈愿-2' },
    ],
  },
}

export const ABYSS = {
  title: '深境螺旋',
  period: '第60期 · 2026年12月16日 至 2027年1月16日重置前',
  version: '7.3「她所眷爱的世界」',
  blessing: {
    name: '霰烁之月',
    text: '角色对敌人造成星超导或星扩散反应伤害时获得1层计数。计数达到6层时，在敌人位置释放冲击波并造成真实伤害。每0.1秒至多获得1层，每6秒至多释放一次冲击波。',
  },
  floors: [
    {
      floor: 9,
      disorder: '角色造成的星扩散伤害提升50%。',
      chambers: [
        { name: '第9层 第1间', first: '持戟羽骑士、舞空羽骑士', second: '巡陆艇·尖端全能攻坚型' },
        { name: '第9层 第2间', first: '持戟羽骑士、兽怪敲打者·冰、兽怪敲打者·火', second: '巡陆艇·尖端火力地效型 ×2' },
        { name: '第9层 第3间', first: '幼嫩的分节树、苍遒的木灵长', second: '巡陆艇·尖端火力地效型、巡陆艇·尖端全能攻坚型' },
      ],
    },
    {
      floor: 10,
      disorder: '角色造成的星超导伤害提升50%。',
      chambers: [
        { name: '第10层 第1间', first: '兽怪投掷者、兽怪捷掠者', second: '愚人众特辖队·火刃突击队 ×2' },
        { name: '第10层 第2间', first: '狮獒护卫、渠道联络人', second: '愚人众特辖队·雷霰近卫军 ×2' },
        { name: '第10层 第3间', first: '凝冰秘法师、凝冰戍卫', second: '愚人众特辖队·雷霰近卫军、疗愈师、火刃突击队' },
      ],
    },
    {
      floor: 11,
      disorder: '队伍中所有角色获得60%冰元素伤害加成，并获得60%风元素伤害加成。',
      chambers: [
        { name: '第11层 第1间', first: '嗥狼追猎者、牙兽狂徒（守护目标）', second: '愚人众特辖队·火刃突击队、线列军、雷霰近卫军、榴铳手' },
        { name: '第11层 第2间', first: '辉电·霜夜灵嗣（先用雷打满元素条，再换冰输出）', second: '圣骸角鳄、圣骸毒蝎' },
        { name: '第11层 第3间', first: '建造特化型机关·芒、遗迹龙兽·地巡', second: '历经百战的浊水粉碎幻灵、浊水喷吐幻灵（免疫水伤）' },
      ],
    },
    {
      floor: 12,
      disorder: '上半：角色的星烁反应造成的伤害提升75%。下半：当前场上角色造成的风元素伤害提升75%。',
      chambers: [
        {
          name: '第12层 第1间',
          first: '嵌合翼骏狮：开场雷盾，星烁反应破盾最快，冰、火、草也能破。',
          second: '守望者·堕天：用火、水、雷、冰记录两次，两次尽量用不同元素。',
        },
        {
          name: '第12层 第2间',
          first: '不灭衍生造物：火抗较高，星烁反应可打断护盾回血。',
          second: '历经百战的凛狼：先祖狼魂的冰盾只吃火扩散或雷扩散。',
        },
        {
          name: '第12层 第3间',
          first: '历经百战的嵌合兽怪箭士：打碎发光根须可瘫痪，火抗较低。',
          second: '古岩龙蜥（冰）：岩抗、冰抗较高，护盾可反击原岩喷吐。',
        },
      ],
    },
  ],
}

export const THEATER = {
  title: '幻想真境剧诗',
  period: '第30季 · 2026年12月1日 至 2027年1月1日更新前',
  elements: ['pyro', 'hydro', 'geo'] as const,
  opening: ['arlecchino', 'bennett', 'furina', 'xingqiu', 'navia', 'illuga'],
  guests: ['chasca', 'varesa', 'kinich', 'iansan'],
  rules: [
    '本期限定元素为火、水、岩。只有这三种元素的角色，以及特邀角色，可以编入队伍。',
    '开幕角色为阿蕾奇诺、班尼特、芙宁娜、行秋、娜维娅、叶洛亚。未持有时可使用试用角色，并获得幻境祝福。',
    '特邀角色为恰斯卡、瓦雷莎、基尼奇、伊安珊。元素不受本期限制，但需要自己持有，或向好友借用。',
    '每位角色初始有2点活力，每出战一次消耗1点。强力角色宜留给后面的首领幕。',
    '本期辉彩祝福有三条：蒸发（火加水）、火晶（火与岩结晶）、水晶（水与岩结晶）。每条最高4级，升级顺序是原态、分支、进阶、极限。进阶会强化该反应的基础效果，也就是反应升级。',
  ],
  blessings: [
    {
      id: 'vaporize',
      name: '蒸发',
      pair: '火 + 水',
      origin: '对敌人触发蒸发后，敌人的火元素抗性与水元素抗性降低25%，持续6秒。',
    },
    {
      id: 'pyro-crystal',
      name: '火晶',
      pair: '火 + 岩',
      origin: '拾取火元素结晶晶片后，全队获得70%火元素伤害加成与岩元素伤害加成，持续9秒。',
    },
    {
      id: 'hydro-crystal',
      name: '水晶',
      pair: '水 + 岩',
      origin: '拾取水元素结晶晶片或触发月结晶后，全队获得70%水元素伤害加成与岩元素伤害加成，反应伤害提升75%，持续9秒。',
    },
  ],
  acts: [
    { name: '第1幕', boss: '机关与遗迹机器', tip: '火元素、弓箭和护盾更稳。先处理遗迹龙兽。', prefer: ['pyro', 'bow', 'shield', 'ousia'] },
    { name: '第2幕', boss: '浊水幻灵与丘丘岩盔王', tip: '火、水、岩都能打。浊水幻灵注意走位。', prefer: ['pyro', 'hydro', 'geo'] },
    { name: '第3幕', boss: '实验性场力发生装置', tip: '芒性攻击可关闭重力场。那维莱特、林尼、芙宁娜较合适。', prefer: ['pneuma', 'hydro', 'pyro'] },
    { name: '第4幕', boss: '保卫战', tip: '火、水输出更快清场，避免石碑被围。', prefer: ['pyro', 'hydro'] },
    { name: '第5幕', boss: '丘丘暴徒与野伏众', tip: '优先集火，并带治疗稳住血线。', prefer: ['heal', 'pyro', 'geo'] },
    { name: '第6幕', boss: '历经百战的自律超算场力发生装置', tip: '核心有岩盾，娜维娅、钟离、下落攻击较合适。', prefer: ['geo', 'claymore', 'plunge', 'pneuma'] },
    { name: '第7幕', boss: '深渊咏者与岩盔王', tip: '火深渊咏者的盾吃水元素。带治疗和护盾更稳。', prefer: ['hydro', 'heal', 'shield'] },
    { name: '第8幕', boss: '蕴光月守宫', tip: '岩伤与治疗更稳。兹白、莉奈娅、哥伦比娅、叶洛亚是本期优先队。', prefer: ['geo', 'heal', 'lunar'] },
    { name: '第9幕', boss: '单挑关', tip: '火元素近战更合适，把强力火C留到这一幕附近。', prefer: ['pyro'] },
    { name: '第10幕', boss: '贪食的匿叶龙山王', tip: '需要高频火元素点燃燃爆弹。玛薇卡、阿蕾奇诺、班尼特较合适。', prefer: ['pyro', 'atk'] },
  ],
}
