import { YARNS } from '../engine/gauge.js'

export default function GaugePicker({ gauge, onChange }) {
  const custom = gauge.yarn === 'propia'
  const pick = (id) => {
    if (id === 'propia') onChange({ ...gauge, yarn: 'propia' })
    else {
      const y = YARNS.find((x) => x.id === id)
      onChange({ yarn: y.id, stitches: y.stitches, rows: y.rows })
    }
  }
  return (
    <fieldset className="field-group">
      <legend>Hilo</legend>
      <label className="field">
        <span>Grosor del hilo</span>
        <select value={gauge.yarn} onChange={(e) => pick(e.target.value)}>
          {YARNS.map((y) => (
            <option key={y.id} value={y.id}>{y.name} · {y.hook}</option>
          ))}
          <option value="propia">Usar mi muestra</option>
        </select>
      </label>
      {custom && (
        <div className="two">
          <label className="field">
            <span>Puntos en 10 cm</span>
            <input type="number" inputMode="decimal" min="4" max="60" value={gauge.stitches} onChange={(e) => onChange({ ...gauge, stitches: Number(e.target.value) || gauge.stitches })} />
          </label>
          <label className="field">
            <span>Vueltas en 10 cm</span>
            <input type="number" inputMode="decimal" min="4" max="60" value={gauge.rows} onChange={(e) => onChange({ ...gauge, rows: Number(e.target.value) || gauge.rows })} />
          </label>
        </div>
      )}
      <p className="hint">
        ¿No sabes cuál es tu tensión? <a href="#/aprende">Aprende a hacer una muestra</a>. Si no la haces, usamos un valor típico para ese grosor.
      </p>
    </fieldset>
  )
}
