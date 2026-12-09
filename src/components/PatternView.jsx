import { useState } from 'react'
import Chart, { Symbol } from './Chart.jsx'
import { groupRows } from '../engine/builder.js'
import { useSettings, updateSettings } from '../store.js'

export function Materials({ pattern, params }) {
  const items = [
    pattern.gaugeText,
    `Aproximadamente ${pattern.meters} m de hilo`,
    'Aguja lanera (de punta roma) para coser y esconder hebras',
    'Marcador de puntos',
  ]
  if (pattern.stuffing) items.push('Relleno (fibra siliconada)')
  if (params?.head) items.push('Ojos de seguridad (o hilo negro para bordarlos)')
  return (
    <ul className="materials">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  )
}

export function Legend() {
  const items = [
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

/** Patrón completo: medidas, materiales, diagrama e instrucciones. */
export default function PatternView({ pattern, params, active: activeProp, onSelect: onSelectProp, doneIds }) {
  const [localActive, setLocalActive] = useState(null)
  const active = activeProp ?? localActive
  const onSelect = onSelectProp ?? ((id) => setLocalActive((a) => (a === id ? null : id)))
  const { explain } = useSettings()

  return (
    <div className="pattern">
      <p className="size">{pattern.size}</p>
      <h3>Materiales</h3>
      <Materials pattern={pattern} params={params} />

      <h3>Diagrama</h3>
      <p className="hint">Toca una vuelta en el diagrama o en las instrucciones para resaltarla.</p>
      <div className="chart-box">
        <Chart chart={pattern.chart} active={active} onSelect={onSelect} />
      </div>
      {pattern.chart.type === 'profile' ? (
        <p className="hint">Cada franja es una vuelta vista de lado: cuanto más ancha, más puntos tiene. La línea punteada es una vuelta por la hebra de atrás.</p>
      ) : (
        <Legend />
      )}

      <div className="row-between">
        <h3>Instrucciones</h3>
        <ExplainToggle />
      </div>
      {pattern.sections.map((sec) => (
        <section key={sec.id} className="section">
          {pattern.sections.length > 1 || sec.repeat ? <h4>{sec.title}</h4> : null}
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
      {pattern.assembly && <p className="note">{pattern.assembly}</p>}
    </div>
  )
}
