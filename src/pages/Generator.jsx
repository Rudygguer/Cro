import { useMemo, useState } from 'react'
import ShapeIcon from '../components/ShapeIcon.jsx'
import GaugePicker from '../components/GaugePicker.jsx'
import PatternView from '../components/PatternView.jsx'
import { shapeById, presetById, defaultParams, generate, MODELS } from '../engine/shapes.js'
import { createPattern, useSettings, updateSettings } from '../store.js'
import { fmt } from '../engine/builder.js'
import { YARN_COLORS } from '../engine/pixel.js'

function ParamField({ def, value, onChange, params }) {
  if (def.type === 'data') return null
  if (def.type === 'check') {
    return (
      <label className="switch">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        <span>{def.labelFor ? def.labelFor(params) : def.label}</span>
      </label>
    )
  }
  if (def.type === 'partColors') {
    const map = value || {}
    return (
      <div className="part-colors">
        <span className="pc-title">{def.label}</span>
        {def.partsFor(params).map((part) => {
          const hex = YARN_COLORS.find((c) => c.id === map[part.id])?.hex
          return (
            <label key={part.id} className="pc-row">
              <i className="pc-dot" style={{ background: hex || 'transparent' }} />
              <span>{part.title}</span>
              <select value={map[part.id] || ''} onChange={(e) => onChange({ ...map, [part.id]: e.target.value || undefined })}>
                <option value="">El que quieras</option>
                {YARN_COLORS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          )
        })}
      </div>
    )
  }
  if (def.type === 'select') {
    return (
      <label className="field">
        <span>{def.labelFor ? def.labelFor(params) : def.label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {def.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {def.help && <small>{def.help}</small>}
      </label>
    )
  }
  return (
    <label className="field">
      <span>{def.label} ({def.unit})</span>
      <div className="stepper">
        <button type="button" aria-label="Menos" onClick={() => onChange(Math.max(def.min, Math.round((Number(value) - def.step) * 10) / 10))}>−</button>
        <input type="number" inputMode="decimal" min={def.min} max={def.max} step={def.step} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" aria-label="Más" onClick={() => onChange(Math.min(def.max, Math.round((Number(value) + def.step) * 10) / 10))}>+</button>
      </div>
      {def.help && <small>{def.help}</small>}
    </label>
  )
}

export default function Generator({ shapeId, query }) {
  const shape = shapeById(shapeId)
  const preset = presetById(query.get('pieza'))
  const settings = useSettings()
  const [params, setParams] = useState(() => ({
    ...defaultParams(shape || { params: [] }),
    ...(preset?.params || {}),
    ...(MODELS[query.get('modelo')] ? { modelo: query.get('modelo') } : {}),
  }))
  const [gauge, setGauge] = useState(settings.gauge)
  const result = useMemo(() => (shape ? generate(shape.id, params, gauge) : { error: 'Figura desconocida' }), [shape, params, gauge])

  if (!shape || shape.id === 'grafico') return <div className="page"><p>No encontré esa figura. <a href="#/crear">Volver</a> · <a href="#/graficos">Ir a Pixel art</a></p></div>

  const model = shape.id === 'muneco' ? MODELS[params.modelo] : null
  const title = model?.name || preset?.name || shape.name
  const save = () => {
    const sizeBits = shape.params.filter((p) => p.type === 'number').map((p) => `${fmt(Number(result.params[p.id]))}`).join('×')
    const rec = createPattern({ name: model ? result.pattern.title : `${title} ${sizeBits} cm`, shapeId: shape.id, params: result.params, gauge })
    location.hash = `#/patron/${rec.id}`
  }
  const changeGauge = (g) => {
    setGauge(g)
    updateSettings({ gauge: g })
  }

  return (
    <div className="page generator">
      <a className="back" href="#/crear">← Todas las figuras</a>
      <header className="gen-head">
        <ShapeIcon name={model?.icon || preset?.icon || shape.icon} size={64} />
        <div>
          <h1>{title}</h1>
          <p>{model?.description || preset?.description || shape.description}</p>
        </div>
      </header>

      <div className="gen-grid">
        <form className="panel" onSubmit={(e) => e.preventDefault()}>
          {[...new Set(shape.params.map((d) => d.group || 'Medidas'))].map((group) => (
            <fieldset key={group} className="field-group">
              <legend>{group}</legend>
              {group === 'Personalizar' && <p className="hint">Cambia piezas por las de otro animal, agrega accesorios y elige colores. El dibujo y los pasos se actualizan solos.</p>}
              {shape.params.filter((def) => (def.group || 'Medidas') === group && (!def.when || def.when(params))).map((def) => (
                <ParamField key={def.id} def={def} params={params} value={params[def.id]} onChange={(v) => setParams((p) => ({ ...p, [def.id]: v }))} />
              ))}
            </fieldset>
          ))}
          <GaugePicker gauge={gauge} onChange={changeGauge} />
        </form>

        <div className="panel result">
          {result.error ? (
            <p className="error">{result.error}</p>
          ) : (
            <>
              <div className="row-between">
                <h2>{result.pattern.title}</h2>
                <span className="head-actions">
                  <button className="btn ghost no-print" onClick={() => window.print()}>🖨 Imprimir o PDF</button>
                  <button className="btn" onClick={save}>Guardar en mis patrones</button>
                </span>
              </div>
              <PatternView pattern={result.pattern} params={result.params} />
              <div className="sticky-save">
                <button className="btn big" onClick={save}>Guardar y empezar a tejer</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
