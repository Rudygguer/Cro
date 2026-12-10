import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { fmt } from '../engine/builder.js'
import { MAX_SIDE, MAX_COLORS, colorNames } from '../engine/pixel.js'
import { imagePalette, indexPixels, detectGrid, toCells } from '../engine/imageColors.js'

const BIG = 40000 // desde aquí avisamos que es un dibujo muy grande (cuadritos)

/** Zona de la imagen con dibujo (sin bordes blancos ni transparentes), en píxeles de la imagen. */
function findContent(image) {
  const W = image.naturalWidth
  const H = image.naturalHeight
  const k = Math.min(1, 400 / Math.max(W, H))
  const w = Math.max(1, Math.round(W * k))
  const h = Math.max(1, Math.round(H * k))
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')
  ctx.drawImage(image, 0, 0, w, h)
  const d = ctx.getImageData(0, 0, w, h).data
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x)
      const empty = d[i + 3] < 25 || (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240)
      if (!empty) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
    }
  }
  if (x1 < 0) return { x: 0, y: 0, w: W, h: H }
  const pad = 1
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad)
  return { x: x0 / k, y: y0 / k, w: Math.min(W, (x1 - x0 + 1) / k), h: Math.min(H, (y1 - y0 + 1) / k) }
}

/** Lee la zona elegida de la imagen y busca sus colores reales y si ya viene en cuadritos. */
function analyze(image, crop, count, removed = [], added = []) {
  const k = Math.min(1, MAX_SIDE / Math.max(crop.w, crop.h))
  const aw = Math.max(1, Math.round(crop.w * k))
  const ah = Math.max(1, Math.round(crop.h * k))
  const cv = document.createElement('canvas')
  cv.width = aw
  cv.height = ah
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, crop.x, crop.y, crop.w, crop.h, 0, 0, aw, ah)
  const data = ctx.getImageData(0, 0, aw, ah).data
  const found = imagePalette(data, aw * ah, count, 16, aw)
  // Cambios a mano: colores quitados y colores agregados con el gotero.
  let colors = found.colors.filter((c) => !removed.includes(c))
  for (const c of added) if (!colors.includes(c)) colors.push(c)
  if (!colors.length) colors = found.colors.slice(0, 1)
  colors = colors.slice(0, MAX_COLORS)
  const detected = found.detected
  const idx = indexPixels(data, aw * ah, colors)
  const grid = detectGrid(idx, aw, ah)
  return { aw, ah, colors, detected, idx, grid }
}

/** Dibuja los cuadritos en un canvas (un píxel por cuadrito; el CSS lo agranda sin borronear). */
function CellsCanvas({ w, h, cells, colors, aspect }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d')
    const img = ctx.createImageData(w, h)
    const rgb = colors.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)))
    for (let i = 0; i < w * h; i++) {
      const c = rgb[cells[i]]
      img.data[4 * i] = c[0]; img.data[4 * i + 1] = c[1]; img.data[4 * i + 2] = c[2]; img.data[4 * i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
  }, [w, h, cells, colors])
  return <canvas ref={ref} className="cells-canvas" style={{ aspectRatio: aspect }} />
}

/**
 * Convierte una imagen en pixel art. Empieza con todo el detalle posible
 * (un cuadrito por píxel, o los cuadritos exactos si la imagen ya es pixel art)
 * y con los colores reales de la imagen; luego se ajusta el detalle, el tamaño y los colores.
 */
export default function ImageImport({ image, url, technique, st, row, onUse, onCancel }) {
  const natW = image.naturalWidth
  const natH = image.naturalHeight
  const [crop, setCrop] = useState(() => findContent(image))
  const [count, setCount] = useState(null) // null = colores detectados solos
  const [an, setAn] = useState(null)
  const [busy, setBusy] = useState(true)
  const [detail, setDetail] = useState(null) // ancho en cuadritos (null = el máximo)
  const [drag, setDrag] = useState(null)
  const [removed, setRemoved] = useState([])
  const [added, setAdded] = useState([])
  const [dropper, setDropper] = useState(false) // gotero: tocar la imagen agrega ese color

  // Analizar (en el siguiente cuadro, para que alcance a mostrarse "Analizando…").
  useEffect(() => {
    let alive = true
    const t = setTimeout(() => {
      const a = analyze(image, crop, count, removed, added)
      if (!alive) return
      setAn(a)
      setBusy(false)
    }, 30)
    return () => { alive = false; clearTimeout(t) }
  }, [image, crop, count, removed, added])

  const ratio = technique === 'c2c' ? 1 : row / st // alto de un cuadrito / ancho
  const block = 3.6 / st // cm por bloque de C2C
  const maxN = an ? (an.grid ? an.grid.nx : an.aw) : 1
  const want = Math.max(2, Math.min(maxN, detail ?? maxN))
  const nxRaw = useDeferredValue(want)
  const plan = useMemo(() => {
    if (!an) return null
    let nx = Math.min(nxRaw, maxN)
    const ny0 = (n) => (an.grid ? Math.round((an.grid.ny * n) / an.grid.nx) : Math.round((n * an.ah * ratio) / an.aw))
    let ny = Math.max(2, ny0(nx))
    if (ny > MAX_SIDE) { nx = Math.max(2, Math.floor((nx * MAX_SIDE) / ny)); ny = Math.max(2, ny0(nx)) }
    const cells = toCells(an.idx, an.aw, an.ah, nx, ny, an.colors.length, an.grid)
    // Quitar colores que ya no aparecen al bajar el detalle.
    const used = an.colors.map(() => 0)
    for (const v of cells) used[v]++
    const keep = an.colors.map((_, i) => i).filter((i) => used[i] > 0)
    const remap = new Map(keep.map((old, i) => [old, i]))
    const colors = keep.map((i) => an.colors[i])
    const finalCells = keep.length === an.colors.length ? cells : cells.map((v) => remap.get(v))
    const cm = technique === 'c2c' ? [nx * block, ny * block] : [nx / st, ny / row]
    return { nx, ny, cells: finalCells, colors, cm }
  }, [an, nxRaw, maxN, ratio, technique, st, row, block])

  // ---- Recorte arrastrando sobre la imagen ----
  const box = useRef(null)
  const toImg = (e) => {
    const r = box.current.getBoundingClientRect()
    return [
      Math.max(0, Math.min(natW, ((e.clientX - r.left) / r.width) * natW)),
      Math.max(0, Math.min(natH, ((e.clientY - r.top) / r.height) * natH)),
    ]
  }
  const rectOf = (d) => ({ x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: Math.abs(d.x1 - d.x0), h: Math.abs(d.y1 - d.y0) })
  const pickColor = (x, y) => {
    const cv = document.createElement('canvas')
    cv.width = 1
    cv.height = 1
    const ctx = cv.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 1, 1)
    ctx.drawImage(image, Math.floor(x), Math.floor(y), 1, 1, 0, 0, 1, 1)
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
    const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
    setDropper(false)
    setBusy(true)
    setRemoved((list) => list.filter((c) => c !== hex))
    setAdded((list) => (list.includes(hex) ? list : [...list, hex]))
  }
  const removeColor = (hex) => {
    if (!plan || plan.colors.length < 2) return
    setBusy(true)
    setAdded((list) => list.filter((c) => c !== hex))
    setRemoved((list) => [...list, hex])
  }
  const onDown = (e) => {
    e.preventDefault()
    if (dropper) { pickColor(...toImg(e)); return }
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x, y] = toImg(e)
    setDrag({ x0: x, y0: y, x1: x, y1: y })
  }
  const onMove = (e) => {
    if (!drag) return
    const [x, y] = toImg(e)
    setDrag((d) => ({ ...d, x1: x, y1: y }))
  }
  const onUp = () => {
    if (!drag) return
    const r = rectOf(drag)
    setDrag(null)
    if (r.w < natW * 0.02 || r.h < natH * 0.02) return // fue un clic, no un recorte
    changeCrop(r)
  }
  const changeCrop = (r) => {
    setBusy(true)
    setDetail(null) // al cambiar el recorte, volver al máximo detalle
    setCrop(r)
  }
  const shown = drag ? rectOf(drag) : crop
  const pct = (v, t) => `${(v / t) * 100}%`

  const setCm = (cm) => {
    const v = Number(cm)
    if (!v) return
    setDetail(Math.max(2, Math.min(maxN, Math.round(technique === 'c2c' ? v / block : v * st))))
  }
  const names = plan ? colorNames(plan.colors) : []
  const total = plan ? plan.nx * plan.ny : 0

  return (
    <div className="import-panel">
      <div className="import-sides">
        <figure className="import-side">
          <figcaption>Tu imagen <span className="hint">· {dropper ? 'toca el color que quieres agregar' : 'arrastra para recortar'}</span></figcaption>
          <div
            className={`crop-wrap${dropper ? ' dropper' : ''}`}
            ref={box}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={() => setDrag(null)}
          >
            <img src={url} alt="Imagen elegida" draggable={false} />
            <span className="crop-box" style={{ left: pct(shown.x, natW), top: pct(shown.y, natH), width: pct(shown.w, natW), height: pct(shown.h, natH) }} />
          </div>
          <div className="seg wrap">
            <button type="button" onClick={() => changeCrop(findContent(image))}>Quitar bordes vacíos</button>
            <button type="button" onClick={() => changeCrop({ x: 0, y: 0, w: natW, h: natH })}>Toda la imagen</button>
          </div>
        </figure>
        <figure className="import-side">
          <figcaption>Pixel art {plan && <span className="hint">· {plan.nx} × {plan.ny} cuadritos</span>}</figcaption>
          <div className={`cells-wrap${busy || nxRaw !== want ? ' busy' : ''}`}>
            {plan && <CellsCanvas w={plan.nx} h={plan.ny} cells={plan.cells} colors={plan.colors} aspect={`${plan.cm[0]} / ${plan.cm[1]}`} />}
            {busy && <span className="busy-label">Analizando la imagen…</span>}
          </div>
          {plan && (
            <div className="import-colors">
              {plan.colors.map((hex, i) => (
                <button type="button" key={hex} className="chip-color" title={`${hex} · tocar para quitar este color`} onClick={() => removeColor(hex)}>
                  <span className="dot" style={{ background: hex }} />{names[i]} <span className="x" aria-hidden>×</span>
                </button>
              ))}
              <button type="button" className={`chip-color add${dropper ? ' on' : ''}`} onClick={() => setDropper((d) => !d)}>
                💧 {dropper ? 'Toca tu imagen…' : 'Agregar un color'}
              </button>
              {(removed.length > 0 || added.length > 0) && (
                <button type="button" className="linklike" onClick={() => { setBusy(true); setRemoved([]); setAdded([]) }}>Volver a los colores detectados</button>
              )}
            </div>
          )}
        </figure>
      </div>

      {an && plan && (
        <div className="import-controls">
          {an.grid && (
            <p className="note ok">
              Esta imagen ya está hecha de cuadritos: la leí tal cual, con {an.grid.nx} × {an.grid.ny} cuadritos.
            </p>
          )}
          <label className="field">
            <span>Detalle: <strong>{want} cuadritos de ancho</strong> (máximo {maxN})</span>
            <input type="range" min="2" max={maxN} value={want} onChange={(e) => setDetail(Number(e.target.value))} />
          </label>
          <div className="two">
            <label className="field"><span>Ancho final (cm)</span>
              <input key={`${technique}-${plan.nx}`} type="number" inputMode="decimal" min="1" defaultValue={Math.round(plan.cm[0])} onBlur={(e) => setCm(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') setCm(e.currentTarget.value) }} />
            </label>
            <label className="field"><span>Colores</span>
              <select value={count ?? ''} onChange={(e) => { setBusy(true); setCount(e.target.value ? Number(e.target.value) : null) }}>
                <option value="">Los de la imagen ({an.detected})</option>
                {Array.from({ length: MAX_COLORS - 1 }, (_, i) => i + 2).map((n) => <option key={n} value={n}>{n} colores</option>)}
              </select>
            </label>
          </div>
          <p className="result-line">
            Quedará de <strong>{plan.nx} × {plan.ny} cuadritos</strong>, unos <strong>{fmt(plan.cm[0])} × {fmt(plan.cm[1])} cm</strong>
            {' '}en {technique === 'c2c' ? 'C2C' : 'tapestry'}, con {plan.colors.length} colores.
          </p>
          {total > BIG && (
            <p className="note">
              Es un dibujo muy grande ({total.toLocaleString('es')} {technique === 'c2c' ? 'bloques' : 'puntos'}). Se puede tejer,
              pero tomará mucho tiempo: si quieres, baja el detalle.
            </p>
          )}
          <div className="counter-actions">
            <button type="button" className="btn ghost" onClick={onCancel}>Cancelar</button>
            <button type="button" className="btn" disabled={busy} onClick={() => onUse({ w: plan.nx, h: plan.ny, cells: Array.from(plan.cells), colors: plan.colors })}>Usar este dibujo</button>
          </div>
        </div>
      )}
    </div>
  )
}
