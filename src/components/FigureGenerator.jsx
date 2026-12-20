import { useEffect, useMemo, useRef, useState } from 'react'
import { YARN_COLORS, colorById } from '../engine/pixel.js'
import {
  FIGURES, CATEGORIES, searchFigures, figureDraft, textDraft, buildPrompt, parseAIResponse,
} from '../engine/figures.js'

/** Dibujito chiquito de una figura (un cuadrito = unos pocos píxeles). */
export function Thumb({ w, h, cells, colors, size = 64 }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d')
    const img = ctx.createImageData(w, h)
    const rgb = colors.map((id) => [1, 3, 5].map((k) => parseInt(colorById(id).hex.slice(k, k + 2), 16)))
    for (let i = 0; i < w * h; i++) {
      const c = rgb[cells[i]] || [255, 255, 255]
      img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
  }, [w, h, cells, colors])
  const k = size / Math.max(w, h)
  return <canvas ref={ref} className="thumb" style={{ width: Math.round(w * k), height: Math.round(h * k) }} aria-hidden="true" />
}

const AIS = [
  ['Claude', 'https://claude.ai/new'],
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Gemini', 'https://gemini.google.com/app'],
]

function SearchTab({ onUse, onAskAI, query, setQuery }) {
  const [scale, setScale] = useState(1)
  const [cat, setCat] = useState('')
  const found = useMemo(() => searchFigures(query), [query])
  const list = query.trim() ? found : FIGURES.filter((f) => !cat || f.category === cat)
  const cats = Object.entries(CATEGORIES).filter(([id]) => FIGURES.some((f) => f.category === id))
  return (
    <>
      <label className="field">
        <span>¿Qué quieres tejer?</span>
        <input type="search" value={query} placeholder="gato, flor, corazón, cohete…" onChange={(e) => setQuery(e.target.value)} />
      </label>
      {!query.trim() && (
        <div className="seg wrap fig-cats" role="group" aria-label="Categoría">
          <button type="button" className={!cat ? 'on' : ''} onClick={() => setCat('')}>Todas</button>
          {cats.map(([id, name]) => <button key={id} type="button" className={cat === id ? 'on' : ''} onClick={() => setCat(id)}>{name}</button>)}
        </div>
      )}
      <label className="field fig-scale">
        <span>Tamaño</span>
        <select value={scale} onChange={(e) => setScale(Number(e.target.value))}>
          <option value={1}>Normal (cada cuadrito es 1 punto)</option>
          <option value={2}>Doble (para mantas y cojines)</option>
          <option value={3}>Triple</option>
        </select>
      </label>
      {query.trim() && !found.length && (
        <div className="note">
          No tengo “{query.trim()}” en la biblioteca.{' '}
          <button type="button" className="linklike" onClick={onAskAI}>Pídeselo a una IA →</button>
        </div>
      )}
      <div className="fig-grid">
        {list.map((f) => {
          const d = figureDraft(f)
          return (
            <button key={f.id} type="button" className="fig-card" onClick={() => onUse(figureDraft(f, scale))} title={`Usar ${f.name}`}>
              <Thumb {...d} />
              <span>{f.name}</span>
            </button>
          )
        })}
      </div>
      {query.trim() && found.length > 0 && (
        <p className="hint">¿No es lo que buscabas? <button type="button" className="linklike" onClick={onAskAI}>Pídeselo a una IA</button>.</p>
      )}
    </>
  )
}

function TextTab({ onUse }) {
  const [text, setText] = useState('Hola')
  const [color, setColor] = useState('vinotinto')
  const [bg, setBg] = useState('blanco')
  const [scale, setScale] = useState(1)
  let draft = null
  let error = ''
  try { draft = textDraft(text, { color, background: bg, scale }) } catch (e) { error = e.message }
  const pick = (value, set, other, label) => (
    <label className="field"><span>{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>
        {YARN_COLORS.filter((c) => c.id !== other).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </label>
  )
  return (
    <>
      <label className="field">
        <span>Texto (un renglón por línea)</span>
        <textarea rows={2} value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder="Un nombre, una inicial, una frase corta…" />
      </label>
      <div className="three">
        {pick(color, setColor, bg, 'Letras')}
        {pick(bg, setBg, color, 'Fondo')}
        <label className="field"><span>Tamaño</span>
          <select value={scale} onChange={(e) => setScale(Number(e.target.value))}>
            <option value={1}>Normal</option>
            <option value={2}>Doble</option>
            <option value={3}>Triple</option>
          </select>
        </label>
      </div>
      <p className="hint">Usa &lt;3 o ♥ para un corazón. Las letras miden 7 cuadritos de alto.</p>
      {error ? <p className="error">{error[0].toUpperCase() + error.slice(1)}.</p> : (
        <div className="fig-preview">
          <Thumb {...draft} size={220} />
          <div>
            <p className="hint">{draft.w} × {draft.h} cuadritos</p>
            <button type="button" className="btn" onClick={() => onUse(draft)}>Usar este texto</button>
          </div>
        </div>
      )}
    </>
  )
}

function AITab({ onUse, initial }) {
  const [desc, setDesc] = useState(initial || '')
  const [w, setW] = useState(20)
  const [h, setH] = useState(20)
  const [maxColors, setMaxColors] = useState(5)
  const [copied, setCopied] = useState(false)
  const [answer, setAnswer] = useState('')
  const prompt = buildPrompt({ description: desc, w, h, maxColors })
  let parsed = null
  let error = ''
  if (answer.trim()) {
    try { parsed = parseAIResponse(answer) } catch (e) { error = e.message }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
    } catch {
      // Sin permiso para el portapapeles: seleccionar el texto para copiarlo a mano.
      const ta = document.querySelector('.fig-prompt')
      ta?.select()
      document.execCommand?.('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  const num = (v, set, min, max) => set(Math.max(min, Math.min(max, Math.round(Number(v) || min))))
  return (
    <>
      <ol className="steps">
        <li>Describe lo que quieres y elige el tamaño.</li>
        <li>Copia el prompt y pégalo en una IA (Claude, ChatGPT, Gemini…).</li>
        <li>Copia toda la respuesta de la IA y pégala abajo.</li>
      </ol>
      <label className="field">
        <span>¿Qué quieres que dibuje?</span>
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="un gato durmiendo sobre una luna" />
      </label>
      <div className="three">
        <label className="field"><span>Ancho</span><input type="number" min="8" max="80" value={w} onChange={(e) => num(e.target.value, setW, 8, 80)} /></label>
        <label className="field"><span>Alto</span><input type="number" min="8" max="80" value={h} onChange={(e) => num(e.target.value, setH, 8, 80)} /></label>
        <label className="field"><span>Colores (máx.)</span><input type="number" min="2" max="10" value={maxColors} onChange={(e) => num(e.target.value, setMaxColors, 2, 10)} /></label>
      </div>
      <p className="hint">Entre más chico y con menos colores, más limpio suele salir. 20 × 20 con 4 o 5 colores es un buen comienzo.</p>
      <label className="field">
        <span>Prompt para copiar</span>
        <textarea className="fig-prompt" rows={6} readOnly value={prompt} onFocus={(e) => e.target.select()} />
      </label>
      <div className="side-actions">
        <button type="button" className="btn" onClick={copy}>{copied ? '✓ Copiado' : '📋 Copiar prompt'}</button>
        {AIS.map(([name, url]) => <a key={name} className="btn ghost" href={url} target="_blank" rel="noreferrer">Abrir {name}</a>)}
      </div>
      <label className="field">
        <span>Pega aquí la respuesta de la IA</span>
        <textarea rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={'COLORES\n0 = blanco #FFFFFF\n1 = negro #222222\nDIBUJO\n0000000000\n…'} />
      </label>
      {error && <p className="error">No pude leer la respuesta: {error}</p>}
      {parsed && (
        <div className="fig-preview">
          <Thumb {...parsed} size={220} />
          <div>
            <p className="hint">{parsed.w} × {parsed.h} cuadritos · {parsed.colors.length} colores</p>
            {parsed.warnings.map((m) => <p key={m} className="hint">⚠ {m}</p>)}
            <button type="button" className="btn" onClick={() => onUse({ ...parsed, name: desc.trim() || 'Dibujo de la IA' })}>Usar este dibujo</button>
            <p className="hint">Después lo puedes retocar con el lápiz.</p>
          </div>
        </div>
      )}
    </>
  )
}

/** Panel "Generar una figura": biblioteca, texto o IA. onUse recibe { w, h, cells (lista), colors, name }. */
export default function FigureGenerator({ onUse }) {
  const [tab, setTab] = useState('buscar')
  const [query, setQuery] = useState('')
  return (
    <div className="figgen">
      <div className="seg" role="tablist" aria-label="Cómo generar">
        {[['buscar', '🔎 Biblioteca'], ['texto', '🔤 Texto'], ['ia', '🤖 Con una IA']].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="figgen-body">
        {tab === 'buscar' && <SearchTab onUse={onUse} query={query} setQuery={setQuery} onAskAI={() => setTab('ia')} />}
        {tab === 'texto' && <TextTab onUse={onUse} />}
        {tab === 'ia' && <AITab onUse={onUse} initial={query} />}
      </div>
    </div>
  )
}
