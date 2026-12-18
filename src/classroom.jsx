import { quests as lessons, category as difficulty } from './expedition'
import { useState, useMemo, useRef, useLayoutEffect } from 'preact/hooks'
import { Screen, Popup, Btn, Cat, I, saveFile } from './ui'
import { grades, islands, lessonCode, stations, baseStations, done, total } from './course'
import { parse } from './store'

// Session-only data survives a trip to the projector. Keep no drafts or raw file contents.
let pupils = [],
  serial = 0
const byGrade = grades.map((_, g) => lessons.filter((l) => l.w === g))

const byTier = [...new Set(lessons.map(difficulty))].map((label) => ({
  label,
  group: lessons.filter((l) => difficulty(l) === label),
}))
const baseLessons = baseStations.flatMap((s) => s.lessons)
const maxStars = total(lessons.map((l) => l.tasks.length))
const alias = (id) => '船员 ' + String(id).padStart(2, '0')
function summarize(text, file) {
  const u = parse(text)
  const full = JSON.parse(text)
  if (['stars', 'miss', 'codes', 'ships'].some((k) => typeof full[k] !== 'object' || Array.isArray(full[k])))
    throw Error()
  const complete = byGrade.map((group) => group.filter((l) => done(u, l)).length)
  return {
    file,
    name: u.name,
    complete,
    byDifficulty: byTier.map(({ group }) => group.filter((l) => done(u, l)).length),
    passed: total(complete),
    stars: total(Object.values(u.stars)),
    ships: Object.keys(u.ships).length,
    codes: Object.keys(u.codes).length,
    labs: baseLessons.filter((l) => u.labs?.[l.id]).length,
    missed: Object.keys(u.miss)
      .filter((key) => {
        const [id, i] = key.split('-').map(Number)
        return lessons[id]?.tasks[i]
      })
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    // Only learning fields identify a repeated import of the same file.
    signature: JSON.stringify([u.name, u.stars, Object.entries(u.miss).sort(), u.ships, u.codes, u.labs]),
  }
}

function aggregate(rows) {
  const names = new Map()
  const pending = new Map()
  for (const p of rows) {
    names.set(p.name, (names.get(p.name) || 0) + 1)
    const seen = new Set()
    for (const key of p.missed) {
      const [id, i] = key.split('-').map(Number)
      if (!pending.has(id)) pending.set(id, { lesson: lessons[id], people: 0, counts: [0, 0, 0] })
      const h = pending.get(id)
      if (!seen.has(id)) h.people++
      seen.add(id)
      h.counts[i]++
    }
  }
  const spots = [...pending.values()].sort(
    (a, b) => b.people - a.people || Math.max(...b.counts) - Math.max(...a.counts) || a.lesson.id - b.lesson.id
  )
  const levels = grades.map((_, g) => ({
    completed: total(rows.map((r) => r.complete[g])),
    mastered: rows.filter((r) => r.complete[g] === byGrade[g].length).length,
  }))
  return { spots, levels, names }
}

function download(rows, named) {
  // Remove invisible controls, quote CSV cells, neutralize both ASCII and fullwidth formula prefixes.
  function cell(v) {
    let s = String(v)
      .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
      .trim()
    if (/^[=+@-]/.test(s.normalize('NFKC').trim())) s = "'" + s
    return '"' + s.replaceAll('"', '""') + '"'
  }
  const data = [
    [
      '编号',
      ...(named ? ['昵称'] : []),
      ...grades.map((g, i) => g + '三星关数（共' + byGrade[i].length + '）'),
      ...byTier.map(({ label, group }) => label + '三星关数（共' + group.length + '）'),
      '总通关数（共' + lessons.length + '）',
      '星星（共' + maxStars + '）',
      '航线（共' + baseStations.length + '）',
      '编程（共' + baseStations.length + '）',
      '动手实验（共' + baseLessons.length + '）',
      '待复习题数',
      '待复习关卡与题号',
    ],
  ]
  for (const p of rows) {
    const todo = p.missed.map((k) => {
      const [id, i] = k.split('-').map(Number)
      const l = lessons[id]
      return lessonCode(l) + ' ' + difficulty(l) + ' · ' + l.title + ' 第' + (i + 1) + '题'
    })
    data.push([
      alias(p.id),
      ...(named ? [p.name] : []),
      ...p.complete,
      ...p.byDifficulty,
      p.passed,
      p.stars,
      p.ships,
      p.codes,
      p.labs,
      todo.length,
      todo.join('、'),
    ])
  }
  const csv = '\ufeff' + data.map((a) => a.map(cell).join(',')).join('\r\n')
  saveFile('码力群岛-班级学情' + (named ? '' : '-匿名') + '.csv', csv, 'text/csv;charset=utf-8')
}

function ReviewList({ spots, go }) {
  const [level, choose] = useState(-1)
  const [tier, setTier] = useState('')
  const [showAll, toggle] = useState(false)
  const filtered = spots.filter(
    ({ lesson: l }) => (level === -1 || l.w === level) && (!tier || difficulty(l) === tier)
  )
  return (
    <section class="cr-section stack">
      <div class="row between wrap">
        <h2>
          <I n="Lightbulb" size={23} />
          复习热点
        </h2>
        <select
          aria-label="筛选复习类型"
          value={tier}
          onChange={(e) => {
            setTier(e.target.value)
            toggle(false)
          }}
        >
          <option value="">全部类型</option>
          {byTier.map(({ label }) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>
        <div class="cr-filters row" aria-label="筛选复习等级">
          {['全部', ...grades].map((title, i) => (
            <button
              key={title}
              aria-pressed={level === i - 1}
              onClick={() => {
                choose(i - 1)
                toggle(false)
              }}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <p class="muted">按待复习人数从多到少排列。同一人同一关只计一次，展开可查看各题人数。</p>
      {!filtered.length ? (
        <div class="callout success row">
          <I n="CheckCircle2" />
          所选范围内暂无待复习题。
        </div>
      ) : (
        <div class="cr-hot">
          {(showAll ? filtered : filtered.slice(0, 5)).map(({ lesson: l, people, counts }) => {
            const ranks = counts
              .map((n, i) => ({ n, i }))
              .filter((x) => x.n)
              .sort((a, b) => b.n - a.n)
            return (
              <article class="cr-item" key={l.id}>
                <details>
                  <summary>
                    <div class="cr-title row">
                      <I n="ChevronRight" size={18} />
                      <b>
                        {lessonCode(l)}　{l.title}
                      </b>
                      <span class={people > 1 ? 'cr-heat' : 'cr-cool'}>{people} 人</span>
                    </div>
                    <small>
                      {difficulty(l)} · {stations[l.s].name} · {l.tags.slice(0, 2).join('、')}　/　第 {ranks[0].i + 1}{' '}
                      题有 {ranks[0].n} 人待复习
                    </small>
                  </summary>
                  <div class="cr-questions">
                    {ranks.map(({ n, i }) => (
                      <p key={i}>
                        <b>
                          第 {i + 1} 题 · {n} 人
                        </b>
                        {l.tasks[i].q}
                      </p>
                    ))}
                  </div>
                </details>
                <Btn
                  icon="Presentation"
                  size={17}
                  onClick={() => go('present', l.id)}
                  aria-label={'投屏讲解 ' + l.title}
                >
                  投屏<span class="hide-small">讲解</span>
                </Btn>
              </article>
            )
          })}
        </div>
      )}
      {filtered.length > 5 && (
        <button class="link" onClick={() => toggle(!showAll)}>
          {showAll ? '收起其余关卡' : '再看 ' + (filtered.length - 5) + ' 关'}
          <I n={showAll ? 'ChevronUp' : 'ChevronDown'} size={17} />
        </button>
      )}
    </section>
  )
}

function Roster({ rows, named, show, names, remove, go, disabled }) {
  const [expanded, select] = useState(null)
  const repeated = [...names.values()].some((n) => n > 1)
  return (
    <section class="stack cr-section">
      <div class="row between wrap">
        <h2>
          <I n="Users" size={23} />
          学生进度 <small>共 {rows.length} 人</small>
        </h2>
        <button class="link" aria-pressed={named} onClick={() => show(!named)}>
          <I n={named ? 'EyeOff' : 'Eye'} />
          {named ? '隐藏昵称' : '显示昵称'}
        </button>
      </div>
      <p class="muted">
        每级 {byGrade[0].length} 关，集齐 3 颗星计为通关。点开学生编号可查看各类型进度和个人待复习题。
      </p>
      {repeated && <p class="note">有同名存档，已分别统计。可在结束投屏后显示昵称、展开查看文件名，移除多余记录。</p>}
      <div class="cr-table">
        <div class="cr-grid cr-head" aria-hidden="true">
          <b>学生</b>
          {grades.map((g) => (
            <b key={g}>{g}</b>
          ))}
          <b>已通关</b>
          <b>待复习</b>
        </div>
        {rows.map((r) => (
          <div key={r.id} class="cr-person">
            <button
              class="cr-grid"
              aria-expanded={expanded === r.id}
              onClick={() => select(expanded === r.id ? null : r.id)}
            >
              <span class="cr-who">
                <I n={expanded === r.id ? 'ChevronDown' : 'ChevronRight'} size={16} />
                <bdi>{named ? r.name : alias(r.id)}</bdi>
                {named && names.get(r.name) > 1 && <small>#{r.id}</small>}
              </span>
              {r.complete.map((n, g) => (
                <span key={g}>
                  <small>{grades[g]}</small>
                  {n}
                  <span class="cr-track">
                    <i style={{ width: (n / byGrade[g].length) * 100 + '%' }} />
                  </span>
                </span>
              ))}
              <span>
                <small>已通关</small>
                {r.passed} 关
              </span>
              <span class={r.missed.length ? 'cr-red' : ''}>
                <small>待复习</small>
                {r.missed.length} 题
              </span>
            </button>
            {expanded === r.id && (
              <div class="cr-detail stack">
                <div class="row wrap">
                  <b>{alias(r.id)}</b>
                  <span>
                    星星 {r.stars}/{maxStars}
                  </span>
                  <span>
                    航线 {r.ships}/{baseStations.length}
                  </span>
                  <span>
                    编程 {r.codes}/{baseStations.length}
                  </span>
                  <span>
                    实验 {r.labs}/{baseLessons.length}
                  </span>
                </div>
                <div class="row wrap">
                  {byTier.map(({ label, group }, i) => (
                    <span key={label}>
                      {label} {r.byDifficulty[i]}/{group.length} 关
                    </span>
                  ))}
                </div>
                {named && (
                  <small>
                    来源文件　<bdi>{r.file}</bdi>
                  </small>
                )}
                {r.missed.length ? (
                  <div class="cr-todos row wrap">
                    {r.missed.map((k) => {
                      const [id, i] = k.split('-').map(Number),
                        l = lessons[id]
                      return (
                        <button
                          class="link"
                          key={k}
                          onClick={() => {
                            show(false)
                            go('present', id)
                          }}
                        >
                          <I n="Presentation" size={16} />
                          {lessonCode(l)} {difficulty(l)} · {l.title} · 第 {i + 1} 题
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <small>暂无待复习题</small>
                )}
                <button
                  class="link bad"
                  disabled={disabled}
                  onClick={() => {
                    select(null)
                    remove(r.id)
                  }}
                >
                  <I n="Trash2" size={16} />
                  从本次统计移除
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export function ClassReport({ go, close }) {
  const [rows, setRows] = useState(pupils)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [named, show] = useState(false)
  const [confirm, ask] = useState(false)
  const [drag, hover] = useState(false)
  const picker = useRef()
  const reading = useRef(null)
  const { levels, spots, names } = useMemo(() => aggregate(rows), [rows])
  useLayoutEffect(
    () => () => {
      reading.current = null
    },
    []
  )
  function update(next) {
    pupils = next
    setRows(next)
    if (!next.length) {
      serial = 0
      show(false)
    }
  }
  async function load(files) {
    hover(false)
    if (reading.current || !files.length) return
    const token = {}
    reading.current = token
    setBusy(true)
    const next = [...rows]
    let imported = 0,
      invalid = 0,
      repeated = 0
    for (const [i, f] of files.entries()) {
      setNotice('正在读取 ' + (i + 1) + ' / ' + files.length + ' 份存档…')
      try {
        if (!/\.json$/i.test(f.name) || f.size > 5000000) throw Error()
        const p = summarize(await f.text(), f.name)
        if (reading.current !== token) return
        if (next.some((old) => old.file === p.file && old.signature === p.signature)) {
          repeated++
          continue
        }
        next.push({ ...p, id: ++serial })
        imported++
      } catch {
        invalid++
      }
      if (reading.current !== token) return
    }
    update(next)
    setNotice(
      [
        '新增 ' + imported + ' 份',
        repeated ? '已跳过 ' + repeated + ' 份同名同进度文件' : '',
        invalid ? '有 ' + invalid + ' 份无法读取，请选择游戏导出的 JSON 文件（单份最多 5 MB）' : '',
      ]
        .filter(Boolean)
        .join('。')
    )
    reading.current = null
    setBusy(false)
  }
  const has = rows.length > 0
  return (
    <Screen
      title="班级学情"
      cls="class-report"
      back={close}
      extra={
        <>
          {has && (
            <Btn icon="Download" size={17} disabled={busy} onClick={() => download(rows, named)}>
              {named ? '导出含昵称 CSV' : '导出匿名 CSV'}
            </Btn>
          )}
          <small class="hide-small">仅本次打开有效</small>
        </>
      }
    >
      <input
        type="file"
        hidden
        multiple
        accept=".json,application/json"
        aria-label="选择学生学情文件"
        ref={picker}
        onChange={(e) => {
          const files = Array.from(e.target.files)
          e.target.value = ''
          load(files)
        }}
      />
      <div class={'board stack cr-main' + (!has ? ' cr-start' : '')}>
        <div
          class={'cr-load' + (drag ? ' cr-drag' : '')}
          onDragOver={(e) => {
            e.preventDefault()
            hover(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) hover(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            load(Array.from(e.dataTransfer.files))
          }}
        >
          {!has && <Cat />}
          <div class="cr-message">
            <h1>{has ? '已汇总 ' + rows.length + ' 份存档' : '把全班的航海记录放在一起'}</h1>
            <p>
              {has
                ? '每人保留一份最新存档，同名同进度文件只计一次。'
                : '请学生先设置不同昵称，再到「航海日志」点「导出给老师」。每人选一份最新的 JSON 文件，可一次导入多份。'}
            </p>
          </div>
          <div class="row wrap center">
            <Btn icon="Upload" c={has ? 'blue' : 'orange'} disabled={busy} onClick={() => picker.current.click()}>
              {busy ? '读取中…' : has ? '继续导入' : '批量导入学情'}
            </Btn>
            {has && (
              <Btn icon="Trash2" disabled={busy} onClick={() => ask(true)}>
                清空
              </Btn>
            )}
          </div>
          {!has && <small>也可以把文件拖到这里</small>}
        </div>
        {notice && (
          <p class="cr-notice" role="status">
            {notice}
          </p>
        )}
        <div class="cr-private row">
          <I n="Lock" size={17} />
          <small>
            仅在本页临时保留文件名、昵称与进度，刷新或清空后移除。不会上传文件或替换个人存档。请妥善保管导出的表格。
          </small>
        </div>
        {has && (
          <>
            <div class="cr-summary">
              {levels.map(({ completed, mastered }, i) => {
                const rate = Math.round((completed / rows.length / byGrade[i].length) * 100)
                return (
                  <div key={i} class="cr-level">
                    <div class="row between">
                      <b>
                        {grades[i]}
                        <span> · {islands[i]}</span>
                      </b>
                      <strong>{rate}%</strong>
                    </div>
                    <div class="cr-track">
                      <i style={{ width: rate + '%' }} />
                    </div>
                    <small>
                      人均 {(completed / rows.length).toFixed(1)} / {byGrade[i].length} 关{' '}
                      <span>{mastered} 人全通</span>
                    </small>
                  </div>
                )
              })}
            </div>
            <ReviewList spots={spots} go={go} />
            <Roster
              {...{ rows, named, show, names, go }}
              disabled={busy}
              remove={(id) => {
                update(rows.filter((p) => p.id !== id))
                setNotice('已移除 ' + alias(id) + ' 的统计记录，原文件仍保留。')
              }}
            />
          </>
        )}
        {!has && (
          <div class="cr-features">
            {[
              ['ListChecks', '各级通关进度'],
              ['Presentation', '按错题投屏讲解'],
              ['FileDown', '导出班级 CSV'],
            ].map(([icon, label]) => (
              <span key={icon}>
                <I n={icon} />
                {label}
              </span>
            ))}
          </div>
        )}
      </div>
      {confirm && (
        <Popup title="清空班级学情？" close={() => ask(false)}>
          <p>将从本次统计中移除全部 {rows.length} 份记录。学生的原文件、已导出的表格和个人存档均保留。</p>
          <div class="row stretch">
            <Btn onClick={() => ask(false)}>取消</Btn>
            <Btn
              c="orange"
              onClick={() => {
                update([])
                ask(false)
                setNotice('本次班级统计已清空。')
              }}
            >
              确认清空
            </Btn>
          </div>
        </Popup>
      )}
    </Screen>
  )
}
