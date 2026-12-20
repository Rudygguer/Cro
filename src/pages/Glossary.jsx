import { Symbol } from '../components/Chart.jsx'
import { GLOSSARY } from '../glossary.js'

function GlossarySymbol({ k }) {
  if (!k) return null
  let inner
  if (k === 'ring') inner = <circle r={6} fill="none" stroke="var(--azul)" strokeWidth={1.6} />
  else if (k === 'sl') inner = <circle r={3} fill="var(--azul)" />
  else if (k === 'blo') inner = (
    <g>
      <Symbol k="sc" size={11} y={-2} />
      <path d="M-6,7 Q0,3 6,7" fill="none" stroke="var(--vino)" strokeWidth={1.6} />
    </g>
  )
  else if (k === 'mx') inner = (
    <g stroke="var(--vino)" strokeWidth={1.8} strokeLinecap="round">
      <line x1={-5.5} y1={-5.5} x2={5.5} y2={5.5} />
      <line x1={-5.5} y1={5.5} x2={5.5} y2={-5.5} />
    </g>
  )
  else inner = <Symbol k={k} size={13} />
  return <svg width="40" height="40" viewBox="-10 -10 20 20" aria-hidden="true">{inner}</svg>
}

export default function Glossary() {
  return (
    <div className="page">
      <h1>Glosario</h1>
      <p className="hint">Las abreviaturas que usan los patrones, su símbolo en el diagrama y cómo se hace cada punto.</p>
      <div className="glossary">
        {GLOSSARY.map((g) => (
          <article key={g.name} className="panel gl-item">
            <div className="gl-head">
              <GlossarySymbol k={g.symbol} />
              <div>
                <strong>{g.name}</strong>
                <span className="abbr">{g.abbr}</span>
              </div>
            </div>
            <p>{g.text}</p>
            {g.steps.length > 0 && (
              <ol className="steps">
                {g.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
