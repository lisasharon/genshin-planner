"use client";

import { useEffect, useMemo, useState } from 'react'
import { CHARACTERS, ELEMENTS, iconUrl, type Character, type Element } from '@/data/characters'
import { ABYSS, BANNERS, THEATER } from '@/data/season'
import { planAbyss, planTheater, recommendPulls, type CharacterLevels, type TeamPlan, type TheaterBlessingAdvice } from '@/lib/teams'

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

function parseOwned(value: unknown) {
  return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []
}

function parseLevels(value: unknown): CharacterLevels {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, number] => typeof entry[1] === 'number'),
  )
}

function loadRoster(): { owned: string[]; levels: CharacterLevels } {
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
        <button
          type="button"
          className="ghost fold-toggle"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? '收起' : '展开'}
        </button>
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

export function Planner() {
  const [roster, setRoster] = useState<{ owned: string[]; levels: CharacterLevels }>({ owned: [], levels: {} })
  const [ready, setReady] = useState(false)
  const [account, setAccount] = useState<{ email: string } | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [configured, setConfigured] = useState(true)
  const [syncText, setSyncText] = useState('勾选会先保存在这台设备上')
  const [cloudReady, setCloudReady] = useState(false)
  const owned = roster.owned
  const levels = roster.levels
  const [query, setQuery] = useState('')
  const [onlyOwned, setOnlyOwned] = useState(false)
  const [useOpeningTrials, setUseOpeningTrials] = useState(true)
  const [abyssGenerated, setAbyssGenerated] = useState(false)
  const [theaterGenerated, setTheaterGenerated] = useState(false)
  const [abyssOpen, setAbyssOpen] = useState(false)
  const [theaterOpen, setTheaterOpen] = useState(false)
  const [rosterOpen, setRosterOpen] = useState(true)
  const [abyssTeamsOpen, setAbyssTeamsOpen] = useState(true)
  const [theaterTeamsOpen, setTheaterTeamsOpen] = useState(true)
  const [bannerOpen, setBannerOpen] = useState({
    current: true,
    previous: true,
    next: true,
  })
  const [floorOpen, setFloorOpen] = useState<Record<number, boolean>>({
    11: true,
    12: true,
  })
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
    const local = loadRoster()
    setRoster(local)
    setReady(true)
    void fetch('/api/me')
      .then((response) => response.json())
      .then(async (body: { signedIn?: boolean; configured?: boolean; email?: string }) => {
        setConfigured(body.configured !== false)
        if (!body.signedIn) {
          setAccount(null)
          setSyncText('未登录时，勾选只保存在这台设备上')
          setCloudReady(true)
          return
        }
        const saved = await fetch('/api/roster').then((response) => response.json()) as { roster?: { owned?: unknown; levels?: unknown } | null }
        const cloud = saved.roster
        const cloudOwned = Array.isArray(cloud?.owned) ? cloud.owned.filter((id): id is string => typeof id === 'string') : []
        const cloudLevels = cloud?.levels && typeof cloud.levels === 'object' ? cloud.levels as CharacterLevels : {}
        if (cloud && (cloudOwned.length > 0 || Object.keys(cloudLevels).length > 0)) {
          setRoster({ owned: cloudOwned, levels: cloudLevels })
          setSyncText('已从账号读取勾选和等级')
        } else if (local.owned.length > 0 || Object.keys(local.levels).length > 0) {
          await fetch('/api/roster', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(local),
          })
          setSyncText('已把这台设备上的勾选保存到账号')
        } else {
          setSyncText('已登录，勾选会保存到这个账号')
        }
        setAccount({ email: body.email ?? '' })
        setCloudReady(true)
      })
      .catch(() => {
        setSyncText('账号状态没有读到，勾选仍保存在这台设备上')
        setCloudReady(true)
      })
      .finally(() => setAuthReady(true))
  }, [])

  useEffect(() => {
    if (!ready) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ owned, levels }))
    if (!account || !cloudReady) return
    const timer = window.setTimeout(() => {
      void fetch('/api/roster', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ owned, levels }),
      }).then((response) => {
        setSyncText(response.ok ? '已保存到账号' : '账号保存没有完成，这台设备上的勾选还在')
      }).catch(() => {
        setSyncText('账号保存没有完成，这台设备上的勾选还在')
      })
    }, 400)
    return () => window.clearTimeout(timer)
  }, [account, cloudReady, levels, owned, ready])

  const ownedSet = useMemo(() => new Set(owned), [owned])

  const visible = useMemo(() => {
    const keyword = query.trim()
    return CHARACTERS.filter((character) => {
      if (onlyOwned && !ownedSet.has(character.id)) return false
      if (!keyword) return true
      return character.name.includes(keyword)
    })
  }, [ownedSet, onlyOwned, query])

  const stats = useMemo(() => {
    const selected = CHARACTERS.filter((character) => ownedSet.has(character.id))
    return {
      total: selected.length,
      fiveStar: selected.filter((character) => character.rarity === 5).length,
      elements: ELEMENTS.map((element) => ({
        ...element,
        count: selected.filter((character) => character.element === element.id).length,
      })),
    }
  }, [ownedSet])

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

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">原神小助手</p>
        <h1>原神小助手</h1>
        <p className="lede">
          登录后，勾选和角色等级会跟账号保存，换设备也能看到。配队按当前这期深境螺旋和幻想真境剧诗的机制来排，并优先使用已经培养的角色。
        </p>
        <div className="account-bar">
          {account ? (
            <>
              <span>{account.email || '已登录'}</span>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  void fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json' } })
                    .then(() => window.location.assign('/'))
                }}
              >
                退出
              </button>
            </>
          ) : (
            <>
              <a className="ghost account-link" href="/login">登录</a>
              <a className="primary account-link" href="/signup">注册</a>
            </>
          )}
          {authReady && !configured ? <span>登录还没有配置好</span> : null}
        </div>
        <div className="hero-meta">
          <span>已选 {owned.length} / {CHARACTERS.length}</span>
          <span>{ABYSS.period}</span>
          <span>{THEATER.period}</span>
          <span>{syncText}</span>
        </div>
      </header>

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
                <button
                  type="button"
                  className="ghost fold-toggle"
                  aria-expanded={open}
                  aria-controls={`${key}-banner-details`}
                  onClick={() => setBannerOpen((current) => ({ ...current, [key]: !current[key] }))}
                >
                  {open ? '收起' : '展开'}
                </button>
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

      <section className="season-grid">
        <article className="panel">
          <p className="eyebrow">{ABYSS.version}</p>
          <div className="panel-head">
            <h2>{ABYSS.title}</h2>
            <button
              type="button"
              className="ghost fold-toggle"
              aria-expanded={abyssOpen}
              aria-controls="abyss-details"
              onClick={() => setAbyssOpen((open) => !open)}
            >
              {abyssOpen ? '收起' : '展开'}
            </button>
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
        </article>

        <article className="panel">
          <p className="eyebrow">限定火、水、岩</p>
          <div className="panel-head">
            <h2>{THEATER.title}</h2>
            <button
              type="button"
              className="ghost fold-toggle"
              aria-expanded={theaterOpen}
              aria-controls="theater-details"
              onClick={() => setTheaterOpen((open) => !open)}
            >
              {theaterOpen ? '收起' : '展开'}
            </button>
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
        </article>
      </section>

      <section className="panel roster">
        <div className="panel-head">
          <h2>全部角色</h2>
          <button
            type="button"
            className="ghost fold-toggle"
            aria-expanded={rosterOpen}
            aria-controls="roster-details"
            onClick={() => setRosterOpen((open) => !open)}
          >
            {rosterOpen ? '收起' : '展开'}
          </button>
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
                    <button
                      type="button"
                      className="ghost fold-toggle"
                      aria-expanded={open}
                      aria-controls={`element-${element.id}`}
                      onClick={() => setElementOpen((current) => ({ ...current, [element.id]: !current[element.id] }))}
                    >
                      {open ? '收起' : '展开'}
                    </button>
                  </header>
                  {open && (
                    <div id={`element-${element.id}`} className="char-grid">
                      {group.map((character) => {
                        const checked = ownedSet.has(character.id)
                        return (
                          <div
                            key={character.id}
                            className={checked ? 'char-card selected' : 'char-card'}
                            onClick={() => toggle(character.id)}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggle(character.id)}
                              onClick={(event) => event.stopPropagation()}
                            />
                            <select
                              className="char-level"
                              aria-label={`${character.name}等级`}
                              value={levels[character.id] ?? 90}
                              onClick={(event) => event.stopPropagation()}
                              onChange={(event) => setLevel(character.id, Number(event.target.value))}
                            >
                              {LEVEL_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                              ))}
                            </select>
                            <Avatar character={character} />
                            <span className="char-name">{character.name}</span>
                            <span className="char-meta">{character.rarity}星 · {character.weapon}</span>
                            {checked && <span className="char-level-text">{levelLabel(levels[character.id] ?? 90)}</span>}
                            {BANNERS.current.characters.some((item) => item.id === character.id) && <span className="pickup">本期</span>}
                            {BANNERS.previous.characters.some((item) => item.id === character.id) && <span className="pickup">上期</span>}
                            {BANNERS.next.characters.some((item) => item.id === character.id) && <span className="pickup">下期</span>}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        )}
        <div className="generate-bar">
          <button
            type="button"
            className="primary"
            onClick={() => {
              setAbyssGenerated(true)
              setAbyssTeamsOpen(true)
            }}
          >
            生成深渊满星配队
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              setTheaterGenerated(true)
              setTheaterTeamsOpen(true)
            }}
          >
            生成幻想满星配队
          </button>
        </div>
      </section>

      <section className="panel stats-panel">
        <h2>勾选统计</h2>
        <div className="stat-row">
          <span>已选角色 {stats.total}</span>
          <span>五星 {stats.fiveStar}</span>
          <span>四星 {stats.total - stats.fiveStar}</span>
        </div>
        <div className="stat-row">
          {stats.elements.map((element) => (
            <span key={element.id} style={{ color: element.color }}>{element.name} {element.count}</span>
          ))}
        </div>
        <h3>下期抽取建议</h3>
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

      {(abyss || theater) && (
        <section className="results">
          {abyss && (
            <article className="panel">
              <div className="panel-head">
                <h2>深境螺旋推荐</h2>
                <button
                  type="button"
                  className="ghost fold-toggle"
                  aria-expanded={abyssTeamsOpen}
                  aria-controls="abyss-teams"
                  onClick={() => setAbyssTeamsOpen((open) => !open)}
                >
                  {abyssTeamsOpen ? '收起' : '展开'}
                </button>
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
                          <button
                            type="button"
                            className="ghost fold-toggle"
                            aria-expanded={open}
                            aria-controls={`floor-${floor.floor}-lineups`}
                            onClick={() => setFloorOpen((current) => ({ ...current, [floor.floor]: !open }))}
                          >
                            {open ? '收起' : '展开'}
                          </button>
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

          {theater && (
            <article className="panel">
              <div className="panel-head">
                <h2>幻想真境剧诗推荐</h2>
                <button
                  type="button"
                  className="ghost fold-toggle"
                  aria-expanded={theaterTeamsOpen}
                  aria-controls="theater-teams"
                  onClick={() => setTheaterTeamsOpen((open) => !open)}
                >
                  {theaterTeamsOpen ? '收起' : '展开'}
                </button>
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
        </section>
      )}
    </div>
  )
}
