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

      <section className="panel" id="mosaico">
        <h2>Mosaico overlay paso a paso</h2>
        <p>
          El <strong>mosaico overlay</strong> es una forma de tejer dibujos de dos colores. A diferencia del{' '}
          <strong>tapestry</strong>, donde llevas los dos hilos a la vez y vas cambiando, aquí <strong>cada fila se teje con un
          solo color</strong> y no tienes que cargar ningún hilo escondido. Los colores se turnan: una fila del color A, otra
          del color B, otra del A… El dibujo aparece gracias a unos puntos altos (las <strong>X</strong>) que bajan y tapan la
          fila de abajo.
        </p>

        <h3>Qué necesitas</h3>
        <ul className="steps">
          <li>Hilo de <strong>2 colores que contrasten mucho</strong> (por ejemplo, blanco y azul oscuro). Si se parecen, el dibujo no se ve.</li>
          <li>Una aguja de crochet del grosor que pide tu hilo.</li>
          <li>Tijeras: vas a cortar el hilo en cada fila.</li>
          <li>Una aguja lanera (de punta roma) para esconder las hebras al final.</li>
          <li>Opcional: un marcador de puntos.</li>
        </ul>

        <h3>Cómo leer el gráfico</h3>
        <ul className="steps">
          <li>Cada cuadrito es un punto y cada fila del gráfico es una fila de tu tejido.</li>
          <li>Las filas se leen <strong>de abajo hacia arriba</strong>: la fila 1 es la de más abajo.</li>
          <li>Si tejes con la mano derecha, lee cada fila <strong>de derecha a izquierda</strong>. Si eres zurda o zurdo, de izquierda a derecha.</li>
          <li>Al costado de cada fila verás su color: el hilo que usas en esa fila.</li>
          <li><strong>Cuadrito vacío</strong> = 1 <strong>pbt</strong> (punto bajo solo por la hebra de atrás).</li>
          <li><strong>X</strong> = 1 punto alto por delante, metiendo la aguja en la hebra delantera libre del punto de <strong>dos filas más abajo</strong>. Tapa el punto de la fila de en medio, que se salta.</li>
          <li>El <strong>primer y el último punto</strong> de cada fila son pb normales (por las dos hebras): así los bordes quedan firmes.</li>
        </ul>

        <h3>Las primeras filas</h3>
        <ol className="steps">
          <li><strong>Fila 1 (color A):</strong> teje una cadeneta con tantos puntos como columnas tenga el gráfico, más 1. Haz 1 pb en la 2ª cadeneta desde la aguja y 1 pb en cada cadeneta. Corta el hilo dejando unos 15 cm.</li>
          <li><strong>Fila 2 (color B):</strong> vuelve al principio de la fila (no gires el tejido). Empieza con un <strong>pb de pie</strong> en el primer punto, teje pbt en todos los puntos y termina con 1 pb normal en el último. Corta el hilo.</li>
          <li><strong>Fila 3 (color A):</strong> otra vez desde el principio, pb de pie con el color A. Ahora sigue el gráfico: pbt en los cuadritos vacíos y una X donde la veas, en la hebra delantera de la fila 1 (también de color A). Corta el hilo.</li>
          <li><strong>Fila 4 en adelante:</strong> lo mismo, turnando los colores. Las X de una fila de color B bajan a la fila de color B de dos filas atrás.</li>
        </ol>
        <p className="hint">Recuerda: el tejido siempre mira hacia ti por el mismo lado (el derecho). Nunca lo giras.</p>

        <h3>Las 3 reglas del gráfico</h3>
        <p>No cualquier dibujo se puede tejer en mosaico. Tiene que cumplir tres reglas:</p>
        <ol className="steps">
          <li><strong>La primera fila no puede tener cuadritos del otro color.</strong> No hay nada debajo de ella, así que ninguna X puede bajar a taparla.</li>
          <li><strong>La última fila tampoco.</strong> Un cuadrito "del otro color" aparece porque la X de la fila de arriba lo tapa, y encima de la última fila no hay nada.</li>
          <li><strong>Nunca dos X una encima de otra.</strong> Una X necesita la hebra delantera libre de un pbt de dos filas abajo; si ahí hay otra X, no hay dónde tejerla.</li>
        </ol>
        <p className="hint">No te preocupes: el editor de mosaico revisa estas reglas solo, te marca los cuadritos con problemas y puede arreglarlos automáticamente.</p>

        <h3>¿Cortar el hilo en cada fila o ir y volver?</h3>
        <p>
          Hay dos formas de tejer mosaico overlay. Una es <strong>cortar el hilo al final de cada fila</strong> y empezar la
          siguiente siempre desde el mismo lado. La otra es tejer de ida y vuelta llevando los hilos por el costado. Para empezar,
          te recomendamos <strong>cortar en cada fila</strong>: es más fácil, cada fila del gráfico es una fila de tu tejido, siempre
          tejes por el derecho y no te confundes con los colores.
        </p>
        <p>Al terminar te quedan muchas hebras en los costados. Hay dos formas de terminarlas:</p>
        <ul className="steps">
          <li><strong>Flecos:</strong> anuda las hebras de dos en dos, bien cerca del borde, y córtalas todas parejas a unos 8 cm. Es rápido y queda muy lindo en tapices, bufandas y mantas.</li>
          <li><strong>Esconderlas con un borde:</strong> corta las hebras a unos 3 cm, apóyalas sobre el borde y teje 2 vueltas de pb alrededor de toda la pieza, encerrándolas dentro de los puntos. Queda prolijo, ideal para posavasos, bolsos y almohadones.</li>
        </ul>

        <h3>Consejos</h3>
        <ul className="steps">
          <li><strong>Cuenta los puntos</strong> al final de cada fila: siempre deben ser los mismos.</li>
          <li>Pon un <strong>marcador</strong> en el primer punto de cada fila para encontrarlo fácil.</li>
          <li>Deja <strong>hebras de unos 15 cm</strong> al empezar y al cortar: así alcanzan para anudar o esconder.</li>
          <li>Mantén la <strong>tensión pareja</strong>. Las X tienen que estirarse dos filas: no las tejas apretadas.</li>
          <li>Antes de un proyecto grande, teje el <strong>“Posavasos de práctica”</strong> del editor: es chiquito y aprendes todo.</li>
        </ul>
        <a className="btn" href="#/mosaico">Abrir el editor de mosaico</a>
      </section>
    </div>
  )
}
