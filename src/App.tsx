'use client'

import { useEffect, useMemo, useState } from 'react'
import { CHARACTERS, ELEMENTS, iconUrl, type Character, type Element } from './data/characters'
import { ABYSS, BANNERS, THEATER } from './data/season'
import { planAbyss, planTheater, recommendPulls, type CharacterLevels, type TeamPlan, type TheaterBlessingAdvice } from './lib/teams'

const STORAGE_KEY = 'genshin-roster-v2'
const LEGACY_OWNED_KEY = 'genshin-owned-v1'
const LEVEL_OPTIONS = [
  { value: 0, label: '未培养' },
  { value: 40, label: '40级' },
  { value: 50, label: '50级' },
  { value: 60, label: '60级' },
  { value: 70, label: '70级' },
  { value: 80, label: '80级' },
  { value: 90, label: '90级' },
]

const TABS = [
  { id: 'banners', label: '卡池' },
  { id: 'roster', label: '全部角色' },
  { id: 'mine', label: '我的角色' },
  { id: 'abyss', label: '深境螺旋' },
  { id: 'theater', label: '幻想真境' },
] as const

type TabId = (typeof TABS)[number]['id']

type StatFilter =
  | { kind: 'owned' }
  | { kind: 'rarity'; rarity: 4 | 5 }
  | { kind: 'element'; element: Element }

const KNOWN_CHARACTER_IDS = new Set(CHARACTERS.map((character) => character.id))

function parseOwned(value: unknown) {
  return Array.isArray(value) ? value.filter((id) => typeof id === 'string' && KNOWN_CHARACTER_IDS.has(id)) : []
}

function parseLevels(value: unknown): CharacterLevels {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, number] => (
      typeof entry[1] === 'number' && KNOWN_CHARACTER_IDS.has(entry[0])
    )),
  )
}

function loadRoster(): { owned: string[]; levels: CharacterLevels } {
  if (typeof window === 'undefined') return { owned: [], levels: {} }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { owned?: unknown; levels?: unknown }
      return { owned: parseOwned(parsed.owned), levels: parseLevels(parsed.levels) }
    }
    const legacy = localStorage.getItem(LEGACY_OWNED_KEY)
    if (!legacy) return { owned: [], levels: {} }
    return { owned: parseOwned(JSON.parse(legacy) as unknown), levels: {} }
  } catch {
    return { owned: [], levels: {} }
  }
}

function levelLabel(level: number) {
  return LEVEL_OPTIONS.find((item) => item.value === level)?.label ?? `${level}级`
}

function FoldToggle({
  open,
  controls,
  onClick,
}: {
  open: boolean
  controls: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className="ghost fold-toggle"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? '收起' : '展开'}
      onClick={onClick}
    >
      <svg className="fold-arrow" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.1 4.15 6 8.05 9.9 4.15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function Avatar({ character }: { character: Character }) {
  const [failed, setFailed] = useState(false)
  const element = ELEMENTS.find((item) => item.id === character.element)
  if (failed) {
    return (
      <span className="avatar fallback" style={{ background: element?.color }}>
        {character.name.slice(0, 1)}
      </span>
    )
  }
  return (
    <img
      className="avatar"
      src={iconUrl(character.icon)}
      alt=""
      onError={() => setFailed(true)}
    />
  )
}

function CharacterCard({
  character,
  checked,
  level,
  onToggle,
  onLevel,
}: {
  character: Character
  checked: boolean
  level: number
  onToggle: (id: string) => void
  onLevel: (id: string, level: number) => void
}) {
  return (
    <div
      className={checked ? 'char-card selected' : 'char-card'}
      onClick={() => onToggle(character.id)}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(character.id)}
        onClick={(event) => event.stopPropagation()}
      />
      <select
        className="char-level"
        aria-label={`${character.name}等级`}
        value={level}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => onLevel(character.id, Number(event.target.value))}
      >
        {LEVEL_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <Avatar character={character} />
      <span className="char-name">{character.name}</span>
      <span className="char-meta">{character.rarity}星 · {character.weapon}</span>
      {checked && <span className="char-level-text">{levelLabel(level)}</span>}
      {BANNERS.current.characters.some((item) => item.id === character.id) && <span className="pickup">本期</span>}
      {BANNERS.previous.characters.some((item) => item.id === character.id) && <span className="pickup">上期</span>}
      {BANNERS.next.characters.some((item) => item.id === character.id) && <span className="pickup">下期</span>}
    </div>
  )
}

function CharacterGrid({
  characters,
  ownedSet,
  levels,
  onToggle,
  onLevel,
  emptyText,
}: {
  characters: Character[]
  ownedSet: Set<string>
  levels: CharacterLevels
  onToggle: (id: string) => void
  onLevel: (id: string, level: number) => void
  emptyText: string
}) {
  if (characters.length === 0) return <p className="empty-hint">{emptyText}</p>
  return (
    <div className="char-grid">
      {characters.map((character) => (
        <CharacterCard
          key={character.id}
          character={character}
          checked={ownedSet.has(character.id)}
          level={levels[character.id] ?? 90}
          onToggle={onToggle}
          onLevel={onLevel}
        />
      ))}
    </div>
  )
}

function TeamCard({ team, label }: { team: TeamPlan; label: string }) {
  return (
    <article className="team-card">
      <header>
        <p className="eyebrow">{label}</p>
        <h3>{team.name}</h3>
        <span className={team.viable ? 'badge ok' : 'badge warn'}>{team.viable ? '可打满星' : '过渡配置'}</span>
      </header>
      <p className="team-names">
        {team.members.map((member) => {
          const substitutes = team.substitutes?.[member.id] ?? []
          return substitutes.length > 0
            ? `${member.name}（${substitutes.map((item) => item.name).join('、')}）`
            : member.name
        }).join('、')}
      </p>
      <p className="rotation-title">输出手法</p>
      <ol className="notes rotation">
        {team.notes.map((note, index) => (
          <li key={`${index}-${note}`}>{note}</li>
        ))}
      </ol>
    </article>
  )
}

function BlessingAdvice({ advice }: { advice: TheaterBlessingAdvice }) {
  return (
    <div className="blessing-advice">
      <h3>辉彩祝福与反应升级</h3>
      <p>{advice.opening}</p>
      <ol className="notes">
        {advice.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  )
}

function LineupList({
  lineups,
  floor,
}: {
  lineups: { first: TeamPlan; second: TeamPlan; viable: boolean }[]
  floor: number
}) {
  return (
    <div className="team-list">
      {lineups.map((lineup, index) => (
        <LineupCard
          key={`${floor}-${lineup.first.members.map((member) => member.id).join('-')}-${lineup.second.members.map((member) => member.id).join('-')}`}
          lineup={lineup}
          floor={floor}
          index={index}
        />
      ))}
    </div>
  )
}

const LINEUP_LABELS = ['阵容一', '阵容二', '阵容三']

function LineupCard({ lineup, floor, index }: { lineup: { first: TeamPlan; second: TeamPlan; viable: boolean }; floor: number; index: number }) {
  const [open, setOpen] = useState(true)
  const label = LINEUP_LABELS[index] ?? `阵容${index + 1}`
  const detailsId = `floor-${floor}-lineup-${index + 1}`
  return (
    <article className="lineup-card">
      <header className="panel-head">
        <div className="lineup-title">
          <h3>{label}</h3>
          <span className={lineup.viable ? 'badge ok' : 'badge warn'}>{lineup.viable ? '可打满星' : '过渡配置'}</span>
        </div>
        <FoldToggle open={open} controls={detailsId} onClick={() => setOpen((value) => !value)} />
      </header>
      {open && (
        <div id={detailsId} className="lineup-halves">
          <TeamCard team={lineup.first} label={`第${floor}层上半`} />
          <TeamCard team={lineup.second} label={`第${floor}层下半`} />
        </div>
      )}
    </article>
  )
}

function filterTitle(filter: StatFilter) {
  if (filter.kind === 'owned') return '已选角色'
  if (filter.kind === 'rarity') return filter.rarity === 5 ? '五星角色' : '四星角色'
  const element = ELEMENTS.find((item) => item.id === filter.element)
  return `${element?.name ?? ''}元素角色`
}

function matchesFilter(character: Character, filter: StatFilter) {
  if (filter.kind === 'owned') return true
  if (filter.kind === 'rarity') return character.rarity === filter.rarity
  return character.element === filter.element
}

export default function App() {
  const [roster, setRoster] = useState<{ owned: string[]; levels: CharacterLevels }>({ owned: [], levels: {} })
  const owned = roster.owned
  const levels = roster.levels
  const [tab, setTab] = useState<TabId>('banners')
  const [query, setQuery] = useState('')
  const [onlyOwned, setOnlyOwned] = useState(false)
  const [useOpeningTrials, setUseOpeningTrials] = useState(true)
  const [abyssGenerated, setAbyssGenerated] = useState(false)
  const [theaterGenerated, setTheaterGenerated] = useState(false)
  const [abyssOpen, setAbyssOpen] = useState(true)
  const [theaterOpen, setTheaterOpen] = useState(true)
  const [rosterOpen, setRosterOpen] = useState(true)
  const [mineOpen, setMineOpen] = useState(true)
  const [abyssTeamsOpen, setAbyssTeamsOpen] = useState(true)
  const [theaterTeamsOpen, setTheaterTeamsOpen] = useState(true)
  const [statFilter, setStatFilter] = useState<StatFilter>({ kind: 'owned' })
  const [bannerOpen, setBannerOpen] = useState({
    current: true,
    previous: true,
    next: true,
  })
  const [floorOpen, setFloorOpen] = useState<Record<number, boolean>>({
    11: true,
    12: true,
  })
  const [accountEmail, setAccountEmail] = useState<string | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [authConfigured, setAuthConfigured] = useState(false)
  const [elementOpen, setElementOpen] = useState<Record<Element, boolean>>({
    pyro: true,
    hydro: true,
    anemo: true,
    electro: true,
    dendro: true,
    cryo: true,
    geo: true,
  })

  useEffect(() => {
    let cancelled = false
    async function loadAccount() {
      setRoster(loadRoster())
      try {
        const response = await fetch('/api/auth/session')
        const payload = (await response.json()) as { configured?: boolean; user?: { email?: string | null } | null }
        if (cancelled) return
        setAuthConfigured(Boolean(payload.configured))
        const email = payload.user?.email ?? null
        setAccountEmail(email)
        if (email) {
          const rosterResponse = await fetch('/api/roster')
          if (rosterResponse.ok) {
            const saved = (await rosterResponse.json()) as { owned?: unknown; levels?: unknown; empty?: boolean }
            const local = loadRoster()
            if (saved.empty && (local.owned.length > 0 || Object.keys(local.levels).length > 0)) {
              setRoster(local)
            } else {
              setRoster({ owned: parseOwned(saved.owned), levels: parseLevels(saved.levels) })
            }
          }
        }
      } catch {
        if (!cancelled) setAccountEmail(null)
      } finally {
        if (!cancelled) setAuthReady(true)
      }
    }
    void loadAccount()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!authReady) return
    if (accountEmail) {
      void fetch('/api/roster', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ owned, levels }),
      })
      return
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ owned, levels }))
  }, [accountEmail, authReady, owned, levels])

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json' } })
    setAccountEmail(null)
    setRoster(loadRoster())
  }

  const ownedSet = useMemo(() => new Set(owned), [owned])

  const ownedCharacters = useMemo(
    () => CHARACTERS.filter((character) => ownedSet.has(character.id)).sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name, 'zh-CN')),
    [ownedSet],
  )

  const visible = useMemo(() => {
    const keyword = query.trim()
    return CHARACTERS.filter((character) => {
      if (onlyOwned && !ownedSet.has(character.id)) return false
      if (!keyword) return true
      return character.name.includes(keyword)
    })
  }, [ownedSet, onlyOwned, query])

  const stats = useMemo(() => {
    const selected = ownedCharacters
    return {
      total: selected.length,
      fiveStar: selected.filter((character) => character.rarity === 5).length,
      fourStar: selected.filter((character) => character.rarity === 4).length,
      elements: ELEMENTS.map((element) => {
        const ownedInElement = selected.filter((character) => character.element === element.id)
        const allInElement = CHARACTERS.filter((character) => character.element === element.id)
        return {
          ...element,
          count: ownedInElement.length,
          total: allInElement.length,
          fiveStar: ownedInElement.filter((character) => character.rarity === 5).length,
          other: ownedInElement.filter((character) => character.rarity !== 5).length,
        }
      }),
    }
  }, [ownedCharacters])

  const filteredOwned = useMemo(
    () => ownedCharacters.filter((character) => matchesFilter(character, statFilter)),
    [ownedCharacters, statFilter],
  )
  const filteredFiveStar = filteredOwned.filter((character) => character.rarity === 5)
  const filteredOthers = filteredOwned.filter((character) => character.rarity !== 5)

  const pulls = useMemo(() => recommendPulls(owned), [owned])
  const abyss = useMemo(() => (abyssGenerated ? planAbyss(owned, levels) : null), [abyssGenerated, owned, levels])
  const theater = useMemo(
    () => (theaterGenerated ? planTheater(owned, useOpeningTrials, levels) : null),
    [theaterGenerated, owned, useOpeningTrials, levels],
  )

  const setOwned = (next: string[] | ((current: string[]) => string[])) => {
    setRoster((current) => ({
      ...current,
      owned: typeof next === 'function' ? next(current.owned) : next,
    }))
  }

  const toggle = (id: string) => {
    setOwned((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const setLevel = (id: string, level: number) => {
    setRoster((current) => ({
      owned: current.owned.includes(id) ? current.owned : [...current.owned, id],
      levels: { ...current.levels, [id]: level },
    }))
  }

  const toggleElement = (element: Element, checked: boolean) => {
    const ids = CHARACTERS.filter((item) => item.element === element).map((item) => item.id)
    setOwned((current) => {
      const next = new Set(current)
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)))
      return [...next]
    })
  }

  const openTab = (next: TabId) => {
    setTab(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const generateAbyss = () => {
    setAbyssGenerated(true)
    setAbyssTeamsOpen(true)
    openTab('abyss')
  }

  const generateTheater = () => {
    setTheaterGenerated(true)
    setTheaterTeamsOpen(true)
    openTab('theater')
  }

  return (
    <div className="page">
      <div className="topbar">
        <div className="account-bar">
          {accountEmail ? (
            <>
              <span>{accountEmail}</span>
              <button type="button" className="ghost" onClick={() => void logout()}>登出</button>
            </>
          ) : (
            <>
              <a className="ghost account-link" href="/login">登录</a>
              <a className="ghost account-link" href="/signup">注册</a>
              {!authConfigured && authReady && <span className="empty-hint">登录还没有配置好</span>}
            </>
          )}
        </div>
      </div>
      <header className="hero">
        <p className="eyebrow">原神小助手</p>
        <h1>原神小助手</h1>
        <p className="lede">
          {accountEmail ? '勾选和角色等级会保存在这个账号里。' : '勾选和角色等级会保存在本机。登录后会改存到账号。'}
          配队按当前这期深境螺旋和幻想真境剧诗的机制来排，并优先使用已经培养的角色。
        </p>
        <div className="hero-meta">
          <span>已选 {owned.length} / {CHARACTERS.length}</span>
          <span>{ABYSS.period}</span>
          <span>{THEATER.period}</span>
        </div>
      </header>

      <nav className="tabs" aria-label="功能切换">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'tab active' : 'tab'}
            onClick={() => openTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === 'mine' && (
        <>
          <section className="panel mine-panel">
            <div className="panel-head">
              <h2>我的角色</h2>
              <FoldToggle open={mineOpen} controls="mine-details" onClick={() => setMineOpen((open) => !open)} />
            </div>
            {mineOpen && (
              <div id="mine-details" className="panel-body">
                <p>已持有 {ownedCharacters.length} 人，其中五星 {stats.fiveStar}、四星 {stats.fourStar}。点下方角色可以取消持有，也可以改等级。</p>
                {ELEMENTS.map((element) => {
                  const group = ownedCharacters.filter((character) => character.element === element.id)
                  if (group.length === 0) return null
                  return (
                    <section key={element.id} className="element-block">
                      <header>
                        <h3 style={{ color: element.color }}>{element.name}元素</h3>
                        <span>{group.length} 人</span>
                      </header>
                      <CharacterGrid
                        characters={group}
                        ownedSet={ownedSet}
                        levels={levels}
                        onToggle={toggle}
                        onLevel={setLevel}
                        emptyText="这一元素还没有已选角色。"
                      />
                    </section>
                  )
                })}
                {ownedCharacters.length === 0 && <p className="empty-hint">还没有勾选角色，请到全部角色里勾选。</p>}
              </div>
            )}
          </section>

          <section className="panel stats-panel">
          <h2>元素角色统计</h2>
          <p>原神按七元素统计。点击下面的数字或元素，可以查看对应的五星角色和其他角色。</p>
          <div className="stat-row">
            <button
              type="button"
              className={statFilter.kind === 'owned' ? 'stat-chip active' : 'stat-chip'}
              onClick={() => setStatFilter({ kind: 'owned' })}
            >
              已选角色 {stats.total}
            </button>
            <button
              type="button"
              className={statFilter.kind === 'rarity' && statFilter.rarity === 5 ? 'stat-chip active' : 'stat-chip'}
              onClick={() => setStatFilter({ kind: 'rarity', rarity: 5 })}
            >
              五星 {stats.fiveStar}
            </button>
            <button
              type="button"
              className={statFilter.kind === 'rarity' && statFilter.rarity === 4 ? 'stat-chip active' : 'stat-chip'}
              onClick={() => setStatFilter({ kind: 'rarity', rarity: 4 })}
            >
              四星 {stats.fourStar}
            </button>
          </div>
          <div className="element-stat-grid">
            {stats.elements.map((element) => {
              const active = statFilter.kind === 'element' && statFilter.element === element.id
              return (
                <button
                  key={element.id}
                  type="button"
                  className={active ? 'element-stat active' : 'element-stat'}
                  style={{ borderColor: active ? element.color : undefined }}
                  onClick={() => setStatFilter({ kind: 'element', element: element.id })}
                >
                  <strong style={{ color: element.color }}>{element.name}</strong>
                  <span>{element.count} / {element.total}</span>
                  <small>五星 {element.fiveStar} · 其他 {element.other}</small>
                </button>
              )
            })}
          </div>

          <div className="stat-detail">
            <h3>{filterTitle(statFilter)}</h3>
            <section className="element-block">
              <header>
                <h3>五星角色</h3>
                <span>{filteredFiveStar.length} 人</span>
              </header>
              <CharacterGrid
                characters={filteredFiveStar}
                ownedSet={ownedSet}
                levels={levels}
                onToggle={toggle}
                onLevel={setLevel}
                emptyText="这一项还没有已选的五星角色。"
              />
            </section>
            <section className="element-block">
              <header>
                <h3>其他角色</h3>
                <span>{filteredOthers.length} 人</span>
              </header>
              <CharacterGrid
                characters={filteredOthers}
                ownedSet={ownedSet}
                levels={levels}
                onToggle={toggle}
                onLevel={setLevel}
                emptyText="这一项还没有已选的其他角色。"
              />
            </section>
          </div>
        </section>
        </>
      )}

      {tab === 'roster' && (
        <section className="panel roster">
            <div className="panel-head">
              <h2>全部角色</h2>
              <FoldToggle open={rosterOpen} controls="roster-details" onClick={() => setRosterOpen((open) => !open)} />
            </div>
            {rosterOpen && (
              <div id="roster-details" className="panel-body">
                <div className="toolbar">
                  <input
                    value={query}
                    onChange={(event) => {
                      const next = event.target.value
                      setQuery(next)
                      if (next.trim()) {
                        setElementOpen({
                          pyro: true,
                          hydro: true,
                          anemo: true,
                          electro: true,
                          dendro: true,
                          cryo: true,
                          geo: true,
                        })
                      }
                    }}
                    placeholder="搜索角色名"
                    aria-label="搜索角色名"
                  />
                  <label className="check">
                    <input type="checkbox" checked={onlyOwned} onChange={(event) => setOnlyOwned(event.target.checked)} />
                    只看已选
                  </label>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={useOpeningTrials}
                      onChange={(event) => setUseOpeningTrials(event.target.checked)}
                    />
                    剧诗使用开幕试用
                  </label>
                  <button type="button" className="ghost" onClick={() => setOwned([])}>清空</button>
                </div>

                {ELEMENTS.map((element) => {
                  const group = visible
                    .filter((character) => character.element === element.id)
                    .sort((a, b) => b.rarity - a.rarity)
                  const allIds = CHARACTERS.filter((character) => character.element === element.id)
                  const selectedCount = allIds.filter((character) => ownedSet.has(character.id)).length
                  const open = elementOpen[element.id]
                  if (group.length === 0) return null
                  return (
                    <section key={element.id} className="element-block">
                      <header>
                        <h3 style={{ color: element.color }}>{element.name}元素</h3>
                        <span>{selectedCount} / {allIds.length}</span>
                        <button type="button" className="ghost" onClick={() => toggleElement(element.id, selectedCount !== allIds.length)}>
                          {selectedCount === allIds.length ? '取消本元素' : '全选本元素'}
                        </button>
                        <FoldToggle
                          open={open}
                          controls={`element-${element.id}`}
                          onClick={() => setElementOpen((current) => ({ ...current, [element.id]: !current[element.id] }))}
                        />
                      </header>
                      {open && (
                        <div id={`element-${element.id}`}>
                          <CharacterGrid
                            characters={group}
                            ownedSet={ownedSet}
                            levels={levels}
                            onToggle={toggle}
                            onLevel={setLevel}
                            emptyText="没有符合条件的角色。"
                          />
                        </div>
                      )}
                    </section>
                  )
                })}
              </div>
            )}
            <div className="generate-bar">
              <button type="button" className="primary" onClick={generateAbyss}>
                生成深渊满星配队
              </button>
              <button type="button" className="primary" onClick={generateTheater}>
                生成幻想满星配队
              </button>
            </div>
        </section>
      )}

      {tab === 'banners' && (
        <>
          <section className="panel banners">
            {([
              ['current', BANNERS.current],
              ['previous', BANNERS.previous],
              ['next', BANNERS.next],
            ] as const).map(([key, group]) => {
              const open = bannerOpen[key]
              return (
                <div key={group.title} className="banner-group">
                  <div className="panel-head">
                    <h2>{group.title}</h2>
                    <FoldToggle
                      open={open}
                      controls={`${key}-banner-details`}
                      onClick={() => setBannerOpen((current) => ({ ...current, [key]: !current[key] }))}
                    />
                  </div>
                  {open && (
                    <div id={`${key}-banner-details`}>
                      <p>{group.period}</p>
                      <div className="banner-grid">
                        {group.characters.map((item) => {
                          const character = CHARACTERS.find((entry) => entry.id === item.id)
                          if (!character) return null
                          const ownedNow = ownedSet.has(character.id)
                          return (
                            <article key={item.id} className="banner-card featured">
                              <Avatar character={character} />
                              <div>
                                <p className="eyebrow">{item.label}</p>
                                <h3>{character.name}</h3>
                                <p>{ELEMENTS.find((entry) => entry.id === character.element)?.name} · {character.weapon}</p>
                                <span className={ownedNow ? 'badge ok' : 'badge warn'}>{ownedNow ? '已持有' : '未持有'}</span>
                              </div>
                            </article>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </section>

          <section className="panel stats-panel">
            <h2>下期抽取建议</h2>
            <ul className="pull-list">
              {pulls.map((item) => (
                <li key={item.id}>
                  <strong>{item.name}</strong>
                  <span className={item.priority === '建议抽取' ? 'badge warn' : 'badge ok'}>{item.priority}</span>
                  <p>{item.reason}</p>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {tab === 'abyss' && (
        <>
          <article className="panel">
            <p className="eyebrow">{ABYSS.version}</p>
            <div className="panel-head">
              <h2>{ABYSS.title}</h2>
              <FoldToggle open={abyssOpen} controls="abyss-details" onClick={() => setAbyssOpen((open) => !open)} />
            </div>
            {abyssOpen && (
              <div id="abyss-details" className="panel-body">
                <p>{ABYSS.blessing.name}：{ABYSS.blessing.text}</p>
                <div className="floor-list">
                  {ABYSS.floors.map((floor) => (
                    <details key={floor.floor} open={floor.floor >= 11}>
                      <summary>第{floor.floor}层 · {floor.disorder}</summary>
                      <ul>
                        {floor.chambers.map((chamber) => (
                          <li key={chamber.name}>
                            <strong>{chamber.name}</strong>
                            <span>上半：{chamber.first}</span>
                            <span>下半：{chamber.second}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </div>
            )}
            <div className="generate-bar">
              <button type="button" className="primary" onClick={generateAbyss}>
                生成深渊满星配队
              </button>
            </div>
          </article>

          {abyss && (
            <article className="panel">
              <div className="panel-head">
                <h2>深境螺旋推荐</h2>
                <FoldToggle open={abyssTeamsOpen} controls="abyss-teams" onClick={() => setAbyssTeamsOpen((open) => !open)} />
              </div>
              {abyssTeamsOpen && (
                <div id="abyss-teams" className="panel-body">
                  {abyss.warnings.length > 0 && (
                    <ul className="warnings">
                      {abyss.warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  )}
                  <p>每套阵容都同时给出上半和下半，同一角色不会出现在两队里。推荐优先使用五星和常用四星，每层只列出最强的3套。只换一个角色的相近阵容会合并，括号里是可以替换的角色。</p>
                  {abyss.floors.map((floor) => {
                    const viableCount = floor.lineups.filter((lineup) => lineup.viable).length
                    const open = floorOpen[floor.floor] ?? true
                    return (
                      <div key={floor.floor} className="floor-plan">
                        <div className="panel-head">
                          <h3>
                            第{floor.floor}层
                            {viableCount > 0 ? ` · 最强 ${viableCount} 套可打满星` : ' · 暂无满星阵容'}
                          </h3>
                          <FoldToggle
                            open={open}
                            controls={`floor-${floor.floor}-lineups`}
                            onClick={() => setFloorOpen((current) => ({ ...current, [floor.floor]: !open }))}
                          />
                        </div>
                        {open && (
                          <div id={`floor-${floor.floor}-lineups`}>
                            <LineupList lineups={floor.lineups} floor={floor.floor} />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </article>
          )}
        </>
      )}

      {tab === 'theater' && (
        <>
          <article className="panel">
            <p className="eyebrow">限定火、水、岩</p>
            <div className="panel-head">
              <h2>{THEATER.title}</h2>
              <FoldToggle open={theaterOpen} controls="theater-details" onClick={() => setTheaterOpen((open) => !open)} />
            </div>
            {theaterOpen && (
              <div id="theater-details" className="panel-body">
                <ul className="notes">
                  {THEATER.rules.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                <div className="chip-row">
                  <span>开幕</span>
                  {THEATER.opening.map((id) => {
                    const character = CHARACTERS.find((item) => item.id === id)
                    return character ? <em key={id}>{character.name}</em> : null
                  })}
                </div>
                <div className="chip-row">
                  <span>特邀</span>
                  {THEATER.guests.map((id) => {
                    const character = CHARACTERS.find((item) => item.id === id)
                    return character ? <em key={id}>{character.name}</em> : null
                  })}
                </div>
                <ul className="act-list">
                  {THEATER.acts.map((act) => (
                    <li key={act.name}>
                      <strong>{act.name} · {act.boss}</strong>
                      <span>{act.tip}</span>
                    </li>
                  ))}
                </ul>
                <div className="blessing-list">
                  {THEATER.blessings.map((blessing) => (
                    <p key={blessing.id}>
                      <strong>{blessing.name} · {blessing.pair}</strong>
                      <span>{blessing.origin}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}
            <div className="generate-bar">
              <button type="button" className="primary" onClick={generateTheater}>
                生成幻想满星配队
              </button>
            </div>
          </article>

          {theater && (
            <article className="panel">
              <div className="panel-head">
                <h2>幻想真境剧诗推荐</h2>
                <FoldToggle open={theaterTeamsOpen} controls="theater-teams" onClick={() => setTheaterTeamsOpen((open) => !open)} />
              </div>
              {theaterTeamsOpen && (
                <div id="theater-teams" className="panel-body">
                  <p>
                    已持有且可上场 {theater.ownedEligible.length} 人
                    {useOpeningTrials ? `，计入开幕试用后共 ${theater.eligible.length} 人` : ''}。
                  </p>
                  {theater.missingOpening.length > 0 && useOpeningTrials && (
                    <p>未持有的开幕角色将按试用处理：{theater.missingOpening.map((item) => item.name).join('、')}。</p>
                  )}
                  {theater.warnings.length > 0 && (
                    <ul className="warnings">
                      {theater.warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  )}
                  <p>每位角色有2点活力，每出战一次消耗1点。下面按第1幕到第10幕给出一套连贯分配：普通幕优先用较弱角色，第3、6、8、9、10幕再上强力角色。</p>
                  <BlessingAdvice advice={theater.blessings} />
                  <div className="act-plans">
                    {theater.acts.map((act) => {
                      const team = act.teams[0]
                      return (
                        <div key={act.name} className="half-plan">
                          <h4>
                            {act.name} · {act.boss}
                            {team?.viable ? ' · 可打满星' : ' · 过渡配置'}
                          </h4>
                          <p className="act-tip">{act.tip}</p>
                          {team && <TeamCard team={team} label={act.name} />}
                          <p className="stamina-note">{act.blessingHint}</p>
                          <p className="stamina-note">{act.staminaNote}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </article>
          )}
        </>
      )}
    </div>
  )
}
