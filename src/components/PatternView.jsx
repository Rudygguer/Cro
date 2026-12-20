import { useEffect, useRef, useState } from 'react'
import { Symbol, ST_SYMBOL } from './Chart.jsx'
import ChartViewer from './ChartViewer.jsx'
import Chart from './Chart.jsx'
import AssemblyFigure from './AssemblyFigure.jsx'
import { groupRows } from '../engine/builder.js'
import { useSettings, updateSettings } from '../store.js'

export function Materials({ pattern, params }) {
  const items = [
    pattern.gaugeText,
    ...(pattern.colors
      ? pattern.colors.map((c) => `Hilo ${c.name}: unos ${c.meters} m`)
      : [`Aproximadamente ${pattern.meters} m de hilo`]),
    'Aguja lanera (de punta roma) para coser y esconder hebras',
    'Marcador de puntos',
  ]
  if (pattern.stuffing) items.push('Relleno (fibra siliconada)')
  if (params?.head || pattern.eyes) items.push('Ojos de seguridad (o hilo negro para bordarlos)')
  return (
    <ul className="materials">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  )
}

const ST_LABEL = {
  pd: 'pd · punto deslizado',
  pb: 'pb · punto bajo',
  mpa: 'mpa · medio punto alto',
  pa: 'pa · punto alto',
  pad: 'pad · punto alto doble',
  pdd: 'pdd · punto alto triple',
  cangrejo: 'punto cangrejo',
  pina: 'punto piña (puff)',
  garbanzo: 'punto garbanzo (popcorn)',
}
/** Puntos que aparecen en un diagrama de vueltas con grupos (granny, motivos) o de cadeneta (hoja). */
function stitchesOf(chart) {
  const used = new Set()
  const addE = (e) => (typeof e === 'string' ? used.add(e) : (e.sts || []).forEach((st) => used.add(st)))
  if (chart.type === 'chainround') {
    chart.sideA.forEach(addE)
    ;(chart.sideB || []).forEach(addE)
    ;(chart.tip || []).forEach((st) => st !== 'cad2' && used.add(st))
    ;(chart.layers || []).forEach((L) => L.entries.forEach(addE))
    used.add('pd')
  } else {
    for (const r of chart.rounds) for (const e of r.elements) {
      if (e.k === 'grp') (e.sts || [e.st]).forEach((st) => used.add(st))
      if (e.k === 'spike') e.sts.forEach((st) => used.add(st))
    }
  }
  return ['pd', 'pb', 'mpa', 'pa', 'pad', 'pdd', 'cangrejo', 'pina', 'garbanzo'].filter((st) => used.has(st))
}

export function Legend({ granny = false, chart = null }) {
  const items = chart
    ? [...stitchesOf(chart).map((st) => [ST_SYMBOL[st], ST_LABEL[st]]), ['ch', 'cad · cadeneta']]
    : granny
    ? [['dc', 'pa · punto alto'], ['tr', 'pad · punto alto doble'], ['ch', 'cad · cadeneta']]
    : [
      ['sc', 'pb · punto bajo'],
      ['inc', 'aum · aumento'],
      ['dec', 'dism · disminución'],
      ['sc3', '3 pb en el mismo punto'],
      ['ch', 'cad · cadeneta'],
    ]
  return (
    <div className="legend">
      {items.map(([k, t]) => (
        <span key={k}>
          <svg width="18" height="18" viewBox="-9 -9 18 18"><Symbol k={k} size={12} /></svg>
          {t}
        </span>
      ))}
    </div>
  )
}

export function ExplainToggle() {
  const { explain } = useSettings()
  return (
    <label className="switch">
      <input type="checkbox" checked={explain} onChange={(e) => updateSettings({ explain: e.target.checked })} />
      <span>Explicar cada paso</span>
    </label>
  )
}

export function ChartHelp({ chart }) {
  if (chart.type === 'pixel') {
    return <p className="hint">{chart.technique === 'c2c' ? 'Cada cuadrito es un bloque. Toca un cuadrito para ver su diagonal.' : 'Cada cuadrito es un punto bajo. Los números marcan las filas y de qué lado empiezan. Toca un cuadrito para ver su fila.'}{chart.w > 30 || chart.h > 30 ? ' El dibujo está dividido en cuadros de 20 × 20, como un tablero: las letras son las columnas y los números, las filas de cuadros.' : ''}</p>
  }
  if (chart.type === 'mosaic') {
    return <p className="hint">Cada cuadrito es un punto y el dibujo se ve tal como quedará. La X marca un punto alto por delante en la hebra delantera de dos filas más abajo; los cuadritos sin X son pbt. El rectángulo de color al costado es el color de cada fila, y los números están del lado donde empieza cada fila. Las columnas punteadas son el borde (pb por las dos hebras). Toca una fila para ver sus instrucciones.{chart.w > 30 || chart.h > 30 ? ' El dibujo está dividido en cuadros de 20 × 20 para no perderte.' : ''}</p>
  }
  if (chart.type === 'granny') {
    return (
      <>
        <p className="hint">Cada anillo es una vuelta, desde el centro. Los puntos que se abren en abanico salen todos del mismo hueco o punto; los óvalos son cadenetas. En las puntas sobre cadeneta, los puntos van al costado de las cadenetas.</p>
        <Legend chart={chart} />
      </>
    )
  }
  if (chart.type === 'chainround') {
    return (
      <>
        <p className="hint">La fila de óvalos es la cadeneta de base. Arriba están los puntos del primer lado y abajo los del otro lado: cuanto más alto el símbolo, más alto el punto. La línea punteada es la vuelta de borde.</p>
        <Legend chart={chart} />
      </>
    )
  }
  if (chart.type === 'profile') return <p className="hint">Cada franja es una vuelta vista de lado: cuanto más ancha, más puntos tiene. La línea punteada es una vuelta por la hebra de atrás.</p>
  return <Legend />
}

/** Diagrama que corresponde a una sección (o el general). */
export const chartFor = (pattern, sec) => sec?.chart || pattern.chart || null
export const sectionOf = (pattern, rowId) => pattern.sections.find((s) => s.rows.some((r) => r.id === rowId))

const stepText = (s) => (typeof s === 'string' ? s : s.text)
const stepParts = (s) => (typeof s === 'string' ? [] : s.parts || [])

function FigurePanel({ pattern, selPart, onSelectPart }) {
  const goTo = (part) => document.getElementById(`sec-${part}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const item = selPart && pattern.figure.items.find((it) => it.part === selPart)
  return (
    <div className="figure-box">
      <AssemblyFigure figure={pattern.figure} selected={selPart} onSelect={onSelectPart} />
      {item
        ? <p className="hint center"><strong>{item.label}</strong>{' · '}<button type="button" className="linklike" onClick={() => goTo(selPart)}>ver sus instrucciones ↑</button></p>
        : <p className="hint center">Toca una pieza del dibujo o un paso para resaltarlos.</p>}
    </div>
  )
}

/** Armado: dibujo de la figura armada y pasos. Tocar una pieza resalta sus pasos y al revés. */
export function Assembly({ pattern, selPart, onSelectPart, showFigure = true }) {
  const steps = pattern.assembly
  if (!steps) return null
  const list = Array.isArray(steps) ? steps : [steps]
  return (
    <section className="section assembly-sec" data-sec="__armado" id="sec-__armado">
      <h3>Armado</h3>
      <div className={pattern.figure && showFigure ? 'assembly-grid' : ''}>
        {pattern.figure && showFigure && <FigurePanel pattern={pattern} selPart={selPart} onSelectPart={onSelectPart} />}
        <ol className="steps assembly">
          {list.map((st) => {
            const parts = stepParts(st)
            const on = selPart && parts.includes(selPart)
            return (
              <li key={stepText(st)} className={`${on ? 'on' : ''}${parts.length ? ' clickable' : ''}`} onClick={() => parts.length && onSelectPart?.(on ? null : parts[0])}>
                {stepText(st)}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/** Patrón completo: medidas, materiales, diagrama fijo al lado de las instrucciones. */
export default function PatternView({ pattern, params, active: activeProp, onSelect: onSelectProp, doneIds }) {
  const [localActive, setLocalActive] = useState(null)
  const active = activeProp ?? localActive
  const onSelect = onSelectProp ?? ((id) => setLocalActive((a) => (a === id ? null : id)))
  const { explain } = useSettings()
  const [seen, setSeen] = useState(null) // sección que se está leyendo
  const [pickedAt, setPicked] = useState(null) // sección elegida en las pestañas (y la vuelta activa de ese momento)
  const picked = pickedAt && pickedAt.active === active ? pickedAt.id : null
  const [size, setSize] = useState('normal') // tamaño del visor en el celular
  const [selPart, setSelPart] = useState(null)
  const textRef = useRef(null)

  const withChart = pattern.sections.filter((s) => chartFor(pattern, s))
  const shared = !!pattern.chart // un solo diagrama para todo
  const activeSec = active ? sectionOf(pattern, active) : null
  const showFig = !!pattern.figure && (picked === '__armado' || (!picked && seen === '__armado'))
  const viewSec = shared ? null : (pattern.sections.find((s) => s.id === picked) || activeSec || pattern.sections.find((s) => s.id === seen) || withChart[0])
  const chart = shared ? pattern.chart : chartFor(pattern, viewSec)

  // Qué sección se está leyendo, para mostrar su diagrama.
  useEffect(() => {
    if ((shared || withChart.length < 2) && !pattern.figure) return
    const inside = new Set()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inside.add(e.target)
        else inside.delete(e.target)
      }
      // La sección que cruza la línea de lectura y empieza más abajo es la que se está leyendo.
      const last = [...inside].sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0]
      if (last) setSeen(last.dataset.sec)
    }, { rootMargin: getComputedStyle(textRef.current.parentElement).display === 'grid' ? '-35% 0px -55% 0px' : '-68% 0px -22% 0px' })
    textRef.current?.querySelectorAll('[data-sec]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [pattern, shared, withChart.length])

  // Llevar una sección al comienzo de la zona visible (debajo del visor si está encima, en el celular).
  const viewerRef = useRef(null)
  const scrollToSec = (id) => {
    const el = document.getElementById(`sec-${id}`)
    if (!el) return
    const topH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 64
    const v = viewerRef.current
    const stacked = v && getComputedStyle(v.parentElement).display !== 'grid'
    const offset = topH + (stacked ? v.offsetHeight : 0) + 10
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' })
  }
  const pickSec = (id) => {
    setPicked({ id, active })
    scrollToSec(id)
  }
  // Tocar una pieza en el muñequito: resaltarla, llevar las instrucciones a ella y mostrar su diagrama.
  const goPart = (part) => {
    setSelPart(part)
    if (!part) return
    const sec = pattern.sections.find((s) => s.part === part)
    if (sec && chartFor(pattern, sec)) setPicked({ id: sec.id, active })
    scrollToSec(part)
  }
  const figNav = !!pattern.figure && !showFig

  return (
    <div className="pattern">
      <p className="size">{pattern.size}</p>
      <h3>Materiales</h3>
      <Materials pattern={pattern} params={params} />

      <div className={`pv-layout${chart ? '' : ' no-chart'}`}>
        {chart && (
          <aside ref={viewerRef} className={`pv-viewer size-${size}${figNav ? ' with-nav' : ''}`}>
            {((!shared && withChart.length > 1) || pattern.figure) && (
              <div className="sec-tabs" role="tablist" aria-label="Diagrama de cada pieza">
                {pattern.figure && (
                  <button type="button" role="tab" aria-selected={showFig} className={showFig ? 'on' : ''} onClick={() => pickSec('__armado')}>Armado</button>
                )}
                {withChart.map((s) => (
                  <button key={s.id} type="button" role="tab" aria-selected={!showFig && s.id === viewSec?.id} className={!showFig && s.id === viewSec?.id ? 'on' : ''} onClick={() => pickSec(s.id)}>
                    {s.title.replace(/ \((haz|repite).*\)$/, '')}
                  </button>
                ))}
              </div>
            )}
            {showFig ? (
              <div className="viewer fig-viewer">
                <div className="viewer-bar"><span className="viewer-title">Cómo queda armado</span></div>
                <FigurePanel pattern={pattern} selPart={selPart} onSelectPart={goPart} />
              </div>
            ) : (
              <>
                {figNav && (
                  <div className="fig-nav">
                    <AssemblyFigure figure={pattern.figure} selected={selPart} onSelect={goPart} />
                    <p className="hint">Toca una pieza para ir a sus instrucciones y ver su diagrama.</p>
                  </div>
                )}
                <ChartViewer
                  key={shared ? 'all' : viewSec?.id}
                  chart={chart}
                  active={active}
                  onSelect={onSelect}
                  title={shared || withChart.length < 2 ? 'Diagrama' : viewSec?.title.replace(/ \((haz|repite).*\)$/, '')}
                />
                <div className="viewer-foot">
                  <div className="help-full"><ChartHelp chart={chart} /></div>
                  <details className="help-mini">
                    <summary>¿Cómo leer el diagrama?</summary>
                    <ChartHelp chart={chart} />
                  </details>
                  <span className="viewer-size">
                    {size !== 'min' && <button type="button" onClick={() => setSize('min')}>Ocultar ▴</button>}
                    {size !== 'normal' && <button type="button" onClick={() => setSize('normal')}>{size === 'min' ? 'Mostrar ▾' : 'Achicar'}</button>}
                    {size !== 'max' && <button type="button" onClick={() => setSize('max')}>Agrandar</button>}
                  </span>
                </div>
              </>
            )}
          </aside>
        )}

        <div className="pv-text" ref={textRef}>
          <div className="row-between">
            <h3>Instrucciones</h3>
            <ExplainToggle />
          </div>
          {chart && <p className="hint">Toca una vuelta en el diagrama o en las instrucciones para resaltarla.</p>}
          {pattern.sections.map((sec) => (
            <section key={sec.id} id={`sec-${sec.part || sec.id}`} data-sec={sec.id} className={`section${sec.part && sec.part === selPart ? ' part-on' : ''}`}>
              {pattern.sections.length > 1 || sec.repeat ? <h4>{sec.title}</h4> : null}
              {sec.size && <p className="hint">Mide aproximadamente {sec.size}</p>}
              {sec.intro && <p className="intro">{sec.intro}</p>}
              <ol className="rows">
                {groupRows(sec.rows).map((g) => {
                  const on = g.rows.some((r) => r.id === active)
                  const done = doneIds && g.rows.every((r) => doneIds.has(r.id))
                  return (
                    <li key={g.first.id} className={`rowline${on ? ' on' : ''}${done ? ' done' : ''}`} onClick={() => onSelect(g.first.id)}>
                      <span className="label">{g.label}</span>
                      <span className="text">
                        {g.first.text}
                        {explain && <span className="long">{g.rows.length > 1 ? `Haz esto en ${g.rows.length} vueltas seguidas. ` : ''}{g.first.long}</span>}
                        {g.first.notes.map((n) => <span key={n} className="note">{n}</span>)}
                      </span>
                    </li>
                  )
                })}
              </ol>
              {sec.outro && <p className="intro">{sec.outro}</p>}
            </section>
          ))}
          <Assembly pattern={pattern} selPart={selPart} onSelectPart={setSelPart} showFigure={!chart} />
        </div>
      </div>

      {chart && (
        <div className="print-charts">
          <h3>Diagramas</h3>
          {(shared ? [{ id: 'all', title: 'Diagrama', c: pattern.chart }] : withChart.map((s) => ({ id: s.id, title: s.title.replace(/ \((haz|repite).*\)$/, ''), c: chartFor(pattern, s) })))
            .filter((x, i, all) => all.findIndex((y) => y.c === x.c) === i)
            .map((x) => (
              <figure key={x.id} className="print-chart">
                <figcaption>{x.title}</figcaption>
                <Chart chart={x.c} />
                <ChartHelp chart={x.c} />
              </figure>
            ))}
        </div>
      )}
    </div>
  )
}
