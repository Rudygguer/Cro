import { useState } from 'react'
import { useSettings, updateSettings } from '../store.js'

export default function Learn() {
  const { gauge } = useSettings()
  const [w, setW] = useState(20)
  const [h, setH] = useState(20)
  const [cm, setCm] = useState(8)
  const [saved, setSaved] = useState(false)
  const st = Math.round((w / cm) * 10 * 10) / 10
  const rows = Math.round((h / cm) * 10 * 10) / 10
  const valid = w > 0 && h > 0 && cm > 0

  return (
    <div className="page learn">
      <h1>Aprende</h1>

      <section className="panel">
        <h2>¿Qué es una muestra de tensión?</h2>
        <p>
          Cada persona teje más apretado o más suelto, y cada hilo tiene un grosor distinto. La <strong>muestra</strong> es un
          cuadrado de prueba que te dice cuántos puntos y cuántas vueltas te caben en 10 cm. Con ese dato la página
          calcula patrones que salen del tamaño que pediste.
        </p>
        <p>
          <strong>En amigurumi no es obligatoria</strong>: si la pieza sale un poco más grande o más chica, igual queda bonita.
          Si no haces la muestra, la página usa un valor típico para el grosor de hilo que elijas.
        </p>
      </section>

      <section className="panel">
        <h2>Cómo hacerla, paso a paso</h2>
        <ol className="steps">
          <li>Usa el mismo hilo y la misma aguja que vas a usar en tu proyecto.</li>
          <li>Teje una cadeneta de 21 puntos.</li>
          <li>Empezando en la 2ª cadeneta desde la aguja, haz 1 punto bajo en cada cadeneta (20 puntos).</li>
          <li>Sigue tejiendo filas de punto bajo (1 cadeneta, gira, 1 pb en cada punto) hasta tener un cuadrado de unos 10 cm de alto.</li>
          <li>Ponla sobre la mesa sin estirarla. Con una regla, mide cuánto miden de ancho tus 20 puntos.</li>
          <li>Cuenta cuántas filas tienes y mide cuánto miden de alto.</li>
          <li>Escribe esos números en la calculadora de abajo.</li>
        </ol>
        <p className="hint">Truco: en amigurumi se teje apretado. Si al rellenar se ven agujeros, usa una aguja medio milímetro más fina.</p>
      </section>

      <section className="panel">
        <h2>Calculadora de muestra</h2>
        <div className="three">
          <label className="field"><span>Puntos que mediste</span><input type="number" inputMode="numeric" value={w} onChange={(e) => setW(Number(e.target.value))} /></label>
          <label className="field"><span>Filas que mediste</span><input type="number" inputMode="numeric" value={h} onChange={(e) => setH(Number(e.target.value))} /></label>
          <label className="field"><span>Miden (cm)</span><input type="number" inputMode="decimal" value={cm} onChange={(e) => setCm(Number(e.target.value))} /></label>
        </div>
        <p className="hint">Si los puntos y las filas no miden lo mismo, mide los dos sobre el mismo largo (por ejemplo, 8 cm de ancho y 8 cm de alto).</p>
        {valid && (
          <>
            <p className="result-line">Tu tensión: <strong>{st} puntos</strong> y <strong>{rows} vueltas</strong> en 10 cm.</p>
            <button className="btn" onClick={() => { updateSettings({ gauge: { yarn: 'propia', stitches: st, rows } }); setSaved(true) }}>
              Usar esta muestra en mis patrones
            </button>
            {saved && <p className="hint">¡Listo! Los nuevos patrones usarán tu muestra.</p>}
          </>
        )}
        {gauge.yarn === 'propia' && !saved && <p className="hint">Ahora usas tu muestra: {gauge.stitches} puntos y {gauge.rows} vueltas en 10 cm.</p>}
      </section>

      <section className="panel">
        <h2>Cómo leer los patrones</h2>
        <ul className="steps">
          <li><strong>V3</strong> es la vuelta 3 (en círculo). <strong>F3</strong> es la fila 3 (de ida y vuelta).</li>
          <li><strong>(2 pb, aum) x6</strong>: haz 2 puntos bajos y 1 aumento, y repite eso 6 veces.</li>
          <li>El número entre paréntesis al final, como <strong>(24)</strong>, es cuántos puntos debes tener al terminar la vuelta.</li>
          <li><strong>V8–V12</strong> significa que haces lo mismo en las vueltas 8, 9, 10, 11 y 12.</li>
          <li>Activa <strong>“Explicar cada paso”</strong> para ver cada vuelta escrita con palabras.</li>
          <li>Consulta el <a href="#/glosario">glosario</a> para ver cómo se hace cada punto.</li>
        </ul>
      </section>
    </div>
  )
}
