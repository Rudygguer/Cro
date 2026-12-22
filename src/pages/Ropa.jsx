import { useEffect, useMemo, useState } from 'react'
import OutfitFigure from '../components/OutfitFigure.jsx'
import {
  CLOTHES, GARMENTS, GARMENT_ORDER, OPTIONS, OCCASIONS, SKIN_TONES, HAIR_COLORS, UNDERTONES, BEARDS, VERDICTS,
  DEFAULT_PROFILE, DEFAULT_OUTFIT, colorInfo, faceColors, rateOutfit, suggest, personalPalette, beltFor,
} from '../engine/outfit.js'

const KEY = 'crochet.ropa.v1'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw?.outfit && raw?.profile) {
      return {
        profile: { ...DEFAULT_PROFILE, ...raw.profile },
        outfit: { ...DEFAULT_OUTFIT, ...raw.outfit },
        occasion: OCCASIONS[raw.occasion] ? raw.occasion : 'casual',
        saved: Array.isArray(raw.saved) ? raw.saved : [],
      }
    }
  } catch { /* datos dañados: empezar de cero */ }
  return { profile: DEFAULT_PROFILE, outfit: DEFAULT_OUTFIT, occasion: 'casual', saved: [] }
}

const hexOf = (id) => colorInfo(id).hex
const nameOf = (id) => colorInfo(id).name
const garmentName = (k, outfit) => {
  if (k === 'top') return outfit.topType === 'camiseta' ? 'Camiseta' : 'Camisa'
  if (k === 'outer') return outfit.outerType === 'sueter' ? 'Suéter' : 'Chaqueta'
  return GARMENTS[k].name
}

/** Fila de cuadritos con los colores de un outfit. */
function Swatches({ outfit }) {
  return (
    <span className="ropa-sw">
      {GARMENT_ORDER.filter((k) => outfit[k]).map((k) => (
        <span key={k} className="ropa-dot" style={{ background: hexOf(outfit[k]) }} title={`${garmentName(k, outfit)}: ${nameOf(outfit[k])}`} />
      ))}
    </span>
  )
}

function Chip({ id, on, onClick, label }) {
  return (
    <button type="button" className={`ropa-chip${on ? ' on' : ''}`} onClick={onClick} title={label || nameOf(id)} aria-label={label || nameOf(id)} aria-pressed={on}>
      <span className="ropa-dot big" style={{ background: hexOf(id) }} />
      <span>{label || nameOf(id)}</span>
    </button>
  )
}

export default function Ropa() {
  const [state, setState] = useState(load)
  const { profile, outfit, occasion, saved } = state
  const [sel, setSel] = useState('top')
  const [fixKey, setFixKey] = useState('bottom')
  const [ideas, setIdeas] = useState(null)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* sin espacio */ }
  }, [state])

  const setOutfit = (patch) => setState((s) => ({ ...s, outfit: { ...s.outfit, ...patch } }))
  const setProfile = (patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
  const setOccasion = (o) => { setState((s) => ({ ...s, occasion: o })); setIdeas(null) }

  const rating = useMemo(() => rateOutfit(outfit, profile, occasion), [outfit, profile, occasion])
  const palette = useMemo(() => personalPalette(profile), [profile])
  const face = faceColors(profile)
  const v = VERDICTS[rating.verdict]

  const setColor = (k, id) => {
    const patch = { [k]: id }
    // Si cambian los zapatos de cuero y hay cinturón, se sugiere el mismo tono.
    if (k === 'shoes' && outfit.belt) patch.belt = beltFor(id)
    setOutfit(patch)
  }
  const current = outfit[sel]
  const fixColor = outfit[fixKey] || OPTIONS[fixKey][0]
  const findIdeas = () => setIdeas(suggest(fixKey, fixColor, profile, occasion, outfit))
  const surprise = () => {
    const keys = ['top', 'bottom', 'outer']
    const k = keys[Math.floor(Math.random() * keys.length)]
    const opts = OPTIONS[k]
    const list = suggest(k, opts[Math.floor(Math.random() * opts.length)], profile, occasion, outfit, 5)
    if (list.length) setOutfit(list[Math.floor(Math.random() * list.length)].outfit)
  }
  const saveOutfit = () => {
    const name = prompt('Nombre para este outfit:', `${OCCASIONS[occasion].name} ${saved.length + 1}`)
    if (name === null) return
    setState((s) => ({ ...s, saved: [{ id: Date.now().toString(36), name: name.trim() || 'Outfit', outfit: s.outfit, occasion: s.occasion }, ...s.saved].slice(0, 60) }))
  }

  return (
    <div className="page ropa">
      <h1>Ropa</h1>
      <p className="hint">Toca una prenda del muñeco y elige su color. La página te dice si combina, por qué, y qué colores te favorecen a ti.</p>

      <div className="ropa-layout">
        <section className="panel ropa-figure">
          <OutfitFigure
            skin={face.skin}
            hair={face.hair}
            bald={profile.bald}
            beard={profile.beard}
            beardColor={face.beard}
            colors={Object.fromEntries(GARMENT_ORDER.map((k) => [k, outfit[k] ? hexOf(outfit[k]) : null]))}
            topType={outfit.topType}
            outerType={outfit.outerType}
            selected={sel}
            onSelect={setSel}
          />
          <div className={`ropa-verdict ${rating.verdict}`}>
            <span className="ropa-verdict-icon">{v.icon}</span>
            <div>
              <strong>{v.text}</strong>
              <div className="ropa-meter" aria-label={`${rating.score} de 100`}><span style={{ width: `${rating.score}%` }} /></div>
            </div>
            <span className="ropa-score">{rating.score}</span>
          </div>
          <div className="side-actions">
            <button type="button" className="btn" onClick={saveOutfit}>💾 Guardar outfit</button>
            <button type="button" className="btn ghost" onClick={surprise}>🎲 Sorpréndeme</button>
          </div>
        </section>

        <div className="ropa-side">
          <section className="panel">
            <h2>Ocasión</h2>
            <div className="seg wrap" role="group" aria-label="Ocasión">
              {Object.entries(OCCASIONS).map(([id, o]) => (
                <button key={id} type="button" className={occasion === id ? 'on' : ''} onClick={() => setOccasion(id)}>{o.name}</button>
              ))}
            </div>
            <p className="hint">{OCCASIONS[occasion].text}</p>
          </section>

          <section className="panel">
            <h2>Prendas</h2>
            <div className="ropa-garments" role="tablist" aria-label="Prenda">
              {GARMENT_ORDER.map((k) => (
                <button key={k} type="button" role="tab" aria-selected={sel === k} className={`ropa-garment${sel === k ? ' on' : ''}`} onClick={() => setSel(k)}>
                  <span className={`ropa-dot${outfit[k] ? '' : ' none'}`} style={outfit[k] ? { background: hexOf(outfit[k]) } : null} />
                  {garmentName(k, outfit)}
                </button>
              ))}
            </div>

            <div className="ropa-editor">
              <div className="row-between">
                <strong>{garmentName(sel, outfit)}: {current ? nameOf(current) : 'no la llevas'}</strong>
                {GARMENTS[sel].optional && (current
                  ? <button type="button" className="btn ghost small" onClick={() => setOutfit({ [sel]: null })}>Quitar</button>
                  : <button type="button" className="btn small" onClick={() => setColor(sel, sel === 'belt' ? beltFor(outfit.shoes) : OPTIONS[sel][0])}>Ponérmela</button>)}
              </div>
              {sel === 'top' && (
                <div className="seg" role="group" aria-label="Tipo de prenda">
                  {[['camisa', 'Camisa'], ['camiseta', 'Camiseta']].map(([id, label]) => (
                    <button key={id} type="button" className={outfit.topType === id ? 'on' : ''} onClick={() => setOutfit({ topType: id })}>{label}</button>
                  ))}
                </div>
              )}
              {sel === 'outer' && (
                <div className="seg" role="group" aria-label="Tipo de prenda">
                  {[['chaqueta', 'Chaqueta'], ['sueter', 'Suéter']].map(([id, label]) => (
                    <button key={id} type="button" className={outfit.outerType === id ? 'on' : ''} onClick={() => setOutfit({ outerType: id, outer: outfit.outer || OPTIONS.outer[0] })}>{label}</button>
                  ))}
                </div>
              )}
              <div className="ropa-chips">
                {OPTIONS[sel].map((id) => <Chip key={id} id={id} on={current === id} onClick={() => setColor(sel, id)} />)}
                <label className="ropa-chip custom" title="Cualquier otro tono">
                  <input type="color" value={current ? hexOf(current) : '#888888'} onChange={(e) => setColor(sel, e.target.value)} />
                  <span>Otro tono</span>
                </label>
              </div>
            </div>
          </section>

          <section className="panel">
            <h2>¿Por qué?</h2>
            <ul className="ropa-notes">
              {rating.notes.map((n) => (
                <li key={n.text} className={n.kind}>
                  <span aria-hidden="true">{n.kind === 'ok' ? '✅' : n.kind === 'warn' ? '⚠️' : n.kind === 'bad' ? '❌' : '💡'}</span>
                  {n.text}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="panel">
        <h2>Tengo esto, ¿qué me pongo?</h2>
        <p className="hint">Elige una prenda que quieras usar sí o sí, con su color, y te propongo las 5 mejores combinaciones para el resto ({OCCASIONS[occasion].name.toLowerCase()}).</p>
        <div className="ropa-fix">
          <label className="field"><span>Prenda</span>
            <select value={fixKey} onChange={(e) => { setFixKey(e.target.value); setIdeas(null) }}>
              {['top', 'bottom', 'outer', 'shoes', 'scarf', 'hat'].map((k) => <option key={k} value={k}>{garmentName(k, outfit)}</option>)}
            </select>
          </label>
          <label className="field"><span>Color</span>
            <select value={fixColor} onChange={(e) => { setOutfit({ [fixKey]: e.target.value }); setIdeas(null) }}>
              {!OPTIONS[fixKey].includes(fixColor) && <option value={fixColor}>{nameOf(fixColor)}</option>}
              {OPTIONS[fixKey].map((id) => <option key={id} value={id}>{nameOf(id)}</option>)}
            </select>
          </label>
          <button type="button" className="btn" onClick={findIdeas}>Ver ideas</button>
        </div>
        {ideas && (
          <div className="ropa-ideas">
            {ideas.map((r, i) => (
              <button key={i} type="button" className="ropa-idea" onClick={() => setOutfit(r.outfit)}>
                <Swatches outfit={r.outfit} />
                <span className="ropa-idea-text">
                  {GARMENT_ORDER.filter((k) => r.outfit[k] && k !== 'belt').map((k) => `${garmentName(k, r.outfit).toLowerCase()} ${nameOf(r.outfit[k])}`).join(' · ')}
                </span>
                <span className="ropa-idea-score">{VERDICTS[r.verdict].icon} {r.score}</span>
                <span className="ropa-idea-go">Probar →</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="ropa-two">
        <section className="panel">
          <h2>Mi perfil</h2>
          <p className="hint">Con esto la página sabe qué colores te favorecen cerca de la cara. Solo se guarda en este navegador.</p>

          <h3>Tono de piel</h3>
          <div className="ropa-chips">
            {SKIN_TONES.map((t) => (
              <button key={t.id} type="button" className={`ropa-chip${profile.skin === t.id ? ' on' : ''}`} onClick={() => setProfile({ skin: t.id })} aria-pressed={profile.skin === t.id}>
                <span className="ropa-dot big" style={{ background: t.hex }} />{t.name}
              </button>
            ))}
          </div>

          <h3>Subtono <span className="hint">(opcional)</span></h3>
          <div className="seg wrap" role="group" aria-label="Subtono">
            {Object.entries(UNDERTONES).map(([id, u]) => (
              <button key={id} type="button" className={profile.undertone === id ? 'on' : ''} onClick={() => setProfile({ undertone: id })}>{u.name}</button>
            ))}
          </div>
          <p className="hint">{UNDERTONES[profile.undertone].text}</p>
          <details className="ropa-help">
            <summary>¿Cómo sé mi subtono?</summary>
            <ol className="steps">
              <li><strong>Mira las venas de tu muñeca</strong> con luz natural: si se ven verdes, eres cálido; si se ven azules o moradas, eres frío; si no sabes decir, eres neutro.</li>
              <li><strong>Prueba con joyas:</strong> si te queda mejor algo dorado, eres cálido; si te queda mejor algo plateado, eres frío.</li>
            </ol>
          </details>

          <h3>Pelo</h3>
          <label className="switch"><input type="checkbox" checked={profile.bald} onChange={(e) => setProfile({ bald: e.target.checked })} /><span>Soy calvo</span></label>
          {!profile.bald && (
            <div className="ropa-chips">
              {HAIR_COLORS.map((hc) => (
                <button key={hc.id} type="button" className={`ropa-chip${profile.hair === hc.id ? ' on' : ''}`} onClick={() => setProfile({ hair: hc.id, beardColor: profile.beardColor === profile.hair ? hc.id : profile.beardColor })} aria-pressed={profile.hair === hc.id}>
                  <span className="ropa-dot big" style={{ background: hc.hex }} />{hc.name}
                </button>
              ))}
            </div>
          )}

          <h3>Barba</h3>
          <div className="seg wrap" role="group" aria-label="Barba">
            {Object.entries(BEARDS).map(([id, name]) => (
              <button key={id} type="button" className={profile.beard === id ? 'on' : ''} onClick={() => setProfile({ beard: id })}>{name}</button>
            ))}
          </div>
          {profile.beard !== 'ninguna' && (
            <>
              <p className="hint">Color de la barba:</p>
              <div className="ropa-chips">
                {HAIR_COLORS.map((hc) => (
                  <button key={hc.id} type="button" className={`ropa-chip${profile.beardColor === hc.id ? ' on' : ''}`} onClick={() => setProfile({ beardColor: hc.id })} aria-pressed={profile.beardColor === hc.id}>
                    <span className="ropa-dot big" style={{ background: hc.hex }} />{hc.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel">
          <h2>Mis colores</h2>
          <p className="hint">
            Tu contraste personal es <strong>{palette.contrast}</strong>
            {palette.contrast === 'alto' ? ': te quedan muy bien las combinaciones claro con oscuro.' : palette.contrast === 'medio' ? ': te quedan bien contrastes moderados.' : ': te favorecen tonos cercanos entre sí, sin contrastes tan fuertes.'}
          </p>
          <h3>Te favorecen cerca de la cara</h3>
          {palette.best.length ? (
            <ul className="ropa-palette">
              {palette.best.map((c) => (
                <li key={c.id}><span className="ropa-dot big" style={{ background: c.hex }} /><span><strong>{c.name}</strong>{c.why[0] ? `: ${c.why[0]}` : ''}</span></li>
              ))}
            </ul>
          ) : <p className="hint">Completa tu perfil para ver tus mejores colores.</p>}
          <h3>Mejor lejos de la cara</h3>
          {palette.avoid.length ? (
            <ul className="ropa-palette">
              {palette.avoid.map((c) => (
                <li key={c.id}><span className="ropa-dot big" style={{ background: c.hex }} /><span><strong>{c.name}</strong>{c.why[0] ? `: ${c.why[0]}` : ''}</span></li>
              ))}
            </ul>
          ) : <p className="hint">Ninguno en especial: casi todo te queda bien.</p>}
          <p className="hint">Los colores que no te favorecen igual los puedes usar en el pantalón o los zapatos.</p>
        </section>
      </div>

      <section className="panel">
        <h2>Mis outfits guardados</h2>
        {saved.length === 0 ? <p className="hint">Cuando guardes un outfit, aparecerá aquí.</p> : (
          <div className="ropa-ideas">
            {saved.map((s) => {
              const r = rateOutfit(s.outfit, profile, s.occasion)
              return (
                <div key={s.id} className="ropa-idea saved">
                  <Swatches outfit={s.outfit} />
                  <span className="ropa-idea-text"><strong>{s.name}</strong> · {OCCASIONS[s.occasion]?.name}</span>
                  <span className="ropa-idea-score">{VERDICTS[r.verdict].icon} {r.score}</span>
                  <button type="button" className="btn small" onClick={() => setState((st) => ({ ...st, outfit: { ...DEFAULT_OUTFIT, ...s.outfit }, occasion: s.occasion }))}>Ponérmelo</button>
                  <button type="button" className="btn ghost small" onClick={() => confirm(`¿Borrar “${s.name}”?`) && setState((st) => ({ ...st, saved: st.saved.filter((x) => x.id !== s.id) }))}>Borrar</button>
                </div>
              )
            })}
          </div>
        )}
      </section>
      <p className="hint">Colores de la lista: {CLOTHES.length}. Son recomendaciones generales de color: al final, lo más importante es que te sientas cómodo.</p>
    </div>
  )
}
