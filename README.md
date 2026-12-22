# Crochet · Generador de patrones

Página para generar patrones de crochet a la medida: eliges una figura, pones el tamaño en centímetros y el grosor del hilo, y la página calcula el patrón vuelta por vuelta, con su diagrama.

## Qué hace

- **Armador de amigurumi:** osito, gatito, conejito, perrito, ratoncito, pollito, pingüino y muñequito. Eliges el tamaño y te da todas las piezas, con su diagrama, y los pasos para armarlo.
- **Figuras planas:** círculo, hexágono, óvalo, cuadrado en vueltas, rectángulo en filas, triángulo, estrella, flor, hoja, pétalo, medio círculo, aro plano, rombo, corazón plano, pentágono y octágono.
- **Figuras 3D:** esfera, óvalo 3D/huevo, tubo, cápsula, cono, cúpula, gota, cuerpo con base plana, cubo, corazón, rosca (dona), pera, hongo, fresa, zanahoria, estrella rellena y cojín.
- **Partes de amigurumi:** cabeza (con posición de los ojos), cuerpo, brazos, piernas, orejas, hocico, cola, cuerno, nariz y mejillas.
- **Diagrama fijo al lado de las instrucciones** (arriba en el celular), con zoom, que se mueve solo hasta la vuelta que estás tejiendo. Los dibujos grandes se dividen en cuadros como un tablero (A1, B2…).
- **Dibujo del armado:** tocas una pieza y se resaltan sus pasos e instrucciones, y al revés.
- **Patrón en texto y en diagrama** de símbolos, con la opción "Explicar cada paso" para principiantes.
- **Mis patrones:** se guardan con contador de vueltas, contador de puntos, notas y avance.
- **Sincronización en la nube:** escribes la misma clave de sincronización en cada aparato y tus patrones se comparten entre ellos. Sin clave, todo funciona igual guardado en el navegador.
- **Glosario** de puntos y guía para hacer una **muestra de tensión**.

- **Pixel art:** dibuja en una cuadrícula o convierte una imagen. Te da las instrucciones fila por fila en **tapestry** (punto bajo) o diagonal por diagonal en **C2C** (esquina a esquina), con el tamaño final y los metros de cada color.
- **Ropa:** combina colores de ropa de hombre sobre un muñeco (camisa o camiseta, pantalón, chaqueta o suéter, zapatos, cinturón, gorro y bufanda). Califica la combinación con semáforo y explica por qué según reglas de color y la ocasión (casual, trabajo, fiesta, formal), y según tu perfil: tono de piel, subtono opcional, pelo (o calvo) y barba. Propone las 5 mejores combinaciones dejando fija una prenda, muestra tu paleta personal y guarda outfits. Tiene su propio fondo gris carbón con dorado.
- **Generar una figura (en Pixel art):** busca entre 69 figuras propias escribiendo lo que quieres (entiende sinónimos, plurales y diminutivos), escribe textos y nombres en letras de cuadritos, o copia un prompt listo para pegar en cualquier IA (Claude, ChatGPT, Gemini) y pega su respuesta para cargar el dibujo en el editor.
- **Mosaico overlay:** dibuja en dos colores (o empieza con un ejemplo, o convierte una imagen). La página revisa las reglas del mosaico, marca en rojo lo que no se puede tejer y lo arregla con un botón. Da el gráfico con las X y el color de cada fila, las instrucciones fila por fila (con repeticiones), espejo, repetir motivo, colores por franjas, puntos de borde, modo zurdo, y calcula medidas, hilo por color y cuántas hebras quedan para flecos o borde. En **Aprende** hay una guía paso a paso.

## Tecnologías

React 19 + Vite. Todo se calcula en el navegador; la sincronización usa Supabase: los patrones se guardan por clave (la base de datos solo guarda su huella) y solo se pueden leer o escribir con las funciones `crochet_pull` y `crochet_push` y la clave correcta. La página se publica en GitHub Pages.

## Comandos

```bash
npm install
npm run dev      # abrir en modo desarrollo
npm test         # pruebas del motor de cálculo
npm run build    # versión para publicar (carpeta dist/)
```

## Estructura

- `src/engine/`: motor que calcula los patrones (figuras planas, figuras 3D, texto, grosores de hilo). `mosaic.js` tiene las reglas y el patrón del mosaico overlay.
- `src/components/`: diagramas, formulario de hilo, vista del patrón.
- `src/pages/`: pantallas de la página.
- `src/store.js`: guardado de patrones en el navegador.
- `src/cloud.js` y `src/syncPlan.js`: sincronización con Supabase.
