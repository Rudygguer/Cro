// Glosario de puntos y términos. `symbol` es el símbolo del diagrama.
export const GLOSSARY = [
  {
    abbr: 'AM', name: 'Anillo mágico', symbol: 'ring',
    text: 'Una forma de empezar en el centro sin dejar agujero.',
    steps: [
      'Da una vuelta al hilo alrededor de dos dedos, cruzando la hebra por encima.',
      'Mete la aguja dentro del aro, toma el hilo y sácalo.',
      'Haz 1 cadeneta para asegurar (no cuenta como punto).',
      'Teje los puntos bajos que pida el patrón metiendo la aguja dentro del aro.',
      'Tira de la hebra suelta para cerrar el anillo.',
    ],
  },
  {
    abbr: 'cad', name: 'Cadeneta', symbol: 'ch',
    text: 'El punto más básico. Se usa para empezar piezas en filas y para girar.',
    steps: ['Con un lazo en la aguja, pasa el hilo por encima de la aguja (lazada).', 'Saca esa lazada a través del lazo que tienes en la aguja.'],
  },
  {
    abbr: 'pd', name: 'Punto deslizado', symbol: 'sl',
    text: 'Un punto muy bajito que sirve para cerrar vueltas o moverse sin agregar altura.',
    steps: ['Mete la aguja en el punto.', 'Toma el hilo y sácalo de una vez a través del punto y del lazo de la aguja.'],
  },
  {
    abbr: 'pb', name: 'Punto bajo', symbol: 'sc',
    text: 'El punto principal del amigurumi: firme y apretado para que no se vea el relleno.',
    steps: ['Mete la aguja en el punto (por las dos hebras).', 'Toma el hilo y sácalo: tendrás 2 lazos en la aguja.', 'Toma el hilo otra vez y pásalo por los 2 lazos.'],
  },
  {
    abbr: 'aum', name: 'Aumento', symbol: 'inc',
    text: 'Hacer 2 puntos bajos en el mismo punto. La pieza crece en 1 punto.',
    steps: ['Haz 1 punto bajo.', 'Haz otro punto bajo en el mismo punto de antes.'],
  },
  {
    abbr: 'dism', name: 'Disminución invisible', symbol: 'dec',
    text: 'Unir 2 puntos en 1. La pieza se achica en 1 punto. La versión "invisible" casi no se nota.',
    steps: [
      'Mete la aguja solo por la hebra de adelante del siguiente punto.',
      'Sin tejer, mete la aguja también por la hebra de adelante del punto que sigue.',
      'Toma el hilo y sácalo por las dos hebras: tendrás 2 lazos en la aguja.',
      'Toma el hilo y pásalo por los 2 lazos.',
    ],
  },
  {
    abbr: '3 pb en el mismo punto', name: 'Esquina', symbol: 'sc3',
    text: 'Tres puntos bajos en el mismo punto. Forma las esquinas de cuadrados y triángulos.',
    steps: ['Haz 3 puntos bajos seguidos metiendo la aguja siempre en el mismo punto.'],
  },
  {
    abbr: 'hebra de atrás', name: 'Tejer por la hebra de atrás', symbol: 'blo',
    text: 'Cada punto tiene dos hebras arriba (forman una "V"). Si tejes solo por la de atrás, la hebra de adelante queda como una rayita y la pieza dobla, formando un borde. Se usa para hacer bases planas.',
    steps: ['Mira la "V" de arriba del punto.', 'Mete la aguja solo por la hebra más alejada de ti.', 'Teje el punto normal.'],
  },
  {
    abbr: 'V / F', name: 'Vuelta y fila', symbol: null,
    text: 'Vuelta (V) es cuando tejes en círculo, sin girar. Fila (F) es cuando tejes de ida y vuelta, girando el tejido al terminar cada fila.',
    steps: [],
  },
  {
    abbr: 'espiral', name: 'Tejer en espiral', symbol: null,
    text: 'En amigurumi casi siempre se teje en espiral: al terminar una vuelta sigues directamente con la siguiente, sin punto deslizado. Por eso es importante usar un marcador.',
    steps: [],
  },
  {
    abbr: 'marcador', name: 'Marcador de puntos', symbol: null,
    text: 'Un ganchito (o un hilo de otro color) que pones en el primer punto de cada vuelta para saber dónde empieza. Muévelo hacia arriba cada vuelta.',
    steps: [],
  },
  {
    abbr: '(…) x6', name: 'Repeticiones', symbol: null,
    text: 'Lo que está entre paréntesis se repite las veces indicadas. "(2 pb, aum) x6" significa: 2 puntos bajos y 1 aumento, y eso 6 veces seguidas.',
    steps: [],
  },
  {
    abbr: '(36)', name: 'Total de puntos', symbol: null,
    text: 'El número al final de cada vuelta es cuántos puntos debes tener. Cuéntalos para comprobar que vas bien.',
    steps: [],
  },
  {
    abbr: 'rematar', name: 'Rematar y esconder hebras', symbol: null,
    text: 'Al terminar, corta el hilo dejando una hebra, pásala por el último lazo y tira. Luego escóndela por dentro de la pieza con una aguja lanera.',
    steps: [],
  },
  {
    abbr: 'mpa', name: 'Medio punto alto', symbol: 'hdc',
    text: 'Un punto entre el punto bajo y el punto alto. Se usa para pasar de puntos bajos a altos sin escalones, por ejemplo en hojas y pétalos.',
    steps: ['Haz 1 lazada.', 'Mete la aguja en el punto, toma el hilo y sácalo (3 lazos en la aguja).', 'Toma el hilo y pásalo por los 3 lazos a la vez.'],
  },
  {
    abbr: 'pa', name: 'Punto alto', symbol: 'dc',
    text: 'Un punto más alto que el punto bajo (unas 2 veces y media). Es el de los granny, posavasos y tapetes, y el de los bloques de C2C. Al empezar una vuelta, 3 cadenetas reemplazan al primer pa.',
    steps: ['Haz 1 lazada (pasa el hilo por encima de la aguja).', 'Mete la aguja en el punto, toma el hilo y sácalo (3 lazos en la aguja).', 'Toma el hilo y pásalo por 2 lazos.', 'Toma el hilo otra vez y pásalo por los 2 lazos que quedan.'],
  },
  {
    abbr: 'pad', name: 'Punto alto doble', symbol: 'tr',
    text: 'Más alto que el punto alto. Se usa en las esquinas de los granny, en los lóbulos del corazón y en las puntas de estrellas y pétalos. Al empezar una vuelta, 4 cadenetas reemplazan al primer pad.',
    steps: ['Haz 2 lazadas.', 'Mete la aguja en el punto, toma el hilo y sácalo (4 lazos en la aguja).', 'Toma el hilo y pásalo por 2 lazos. Repite 2 veces más hasta que quede 1 lazo.'],
  },
  {
    abbr: 'pdd', name: 'Punto alto triple', symbol: 'dtr',
    text: 'El más alto de todos: para pétalos grandes, alas de mariposa y para rellenar huecos al cuadrar una figura en un granny.',
    steps: ['Haz 3 lazadas.', 'Mete la aguja en el punto, toma el hilo y sácalo (5 lazos en la aguja).', 'Toma el hilo y pásalo por 2 lazos. Repite 3 veces más hasta que quede 1 lazo.'],
  },
  {
    abbr: 'punto piña', name: 'Punto piña (puff)', symbol: 'puff',
    text: 'Un punto abultado y suave, hecho con varias lazadas largas en el mismo punto. Se usa en bordes y mantas.',
    steps: ['Haz 1 lazada, mete la aguja en el punto y saca una lazada larga (hasta la altura de un pa).', 'Repite 2 veces más en el mismo punto: quedan 7 lazos en la aguja.', 'Toma el hilo y pásalo por todos los lazos a la vez.', 'Haz 1 cadeneta para cerrar el punto.'],
  },
  {
    abbr: 'garbanzo', name: 'Punto garbanzo (popcorn)', symbol: 'popcorn',
    text: 'Una bolita en relieve hecha con 5 puntos altos que se cierran juntos.',
    steps: ['Teje 5 pa en el mismo punto.', 'Saca la aguja del lazo y métela en el primer pa de los 5.', 'Vuelve a tomar el lazo que soltaste y pásalo por el primer pa: los 5 puntos se juntan en una bolita.', 'Haz 1 cadeneta para cerrarla.'],
  },
  {
    abbr: 'conchita', name: 'Conchita (concha)', symbol: null,
    text: 'Un abanico de puntos altos (normalmente 5) en el mismo punto, con puntos saltados a los lados. Es el borde clásico de mantas y posavasos.',
    steps: ['Salta 1 punto.', 'Teje 5 pa en el siguiente punto: se abren en abanico.', 'Salta 1 punto y haz 1 pb en el siguiente para sujetar la conchita.'],
  },
  {
    abbr: 'picot', name: 'Piquito (picot)', symbol: null,
    text: 'Un piquito de cadenetas que se usa en bordes delicados.',
    steps: ['Teje 3 cadenetas.', 'Haz 1 punto deslizado en la primera de esas cadenetas: se forma un piquito.'],
  },
  {
    abbr: 'cangrejo', name: 'Punto cangrejo', symbol: 'crab',
    text: 'Un punto bajo tejido hacia atrás (de izquierda a derecha). Forma un cordón retorcido muy lindo para terminar bordes.',
    steps: ['Teje una vuelta de pb y no gires.', 'Mete la aguja en el punto de la derecha (al revés de lo normal), toma el hilo y sácalo.', 'Toma el hilo y pásalo por los 2 lazos.', 'Sigue así, avanzando hacia la derecha.'],
  },
  {
    abbr: 'tapestry', name: 'Tapestry crochet', symbol: null,
    text: 'Técnica para tejer dibujos con varios colores en punto bajo. Los colores que no usas viajan escondidos dentro de los puntos, así no quedan hebras sueltas por detrás.',
    steps: ['Teje con un color y apoya los otros hilos encima de los puntos de la fila de abajo.', 'Mete la aguja por debajo de esos hilos al tejer cada punto, para que queden encerrados.', 'Para cambiar de color, en el último punto del color viejo haz la última lazada con el color nuevo.'],
  },
  {
    abbr: 'C2C', name: 'Esquina a esquina (corner to corner)', symbol: null,
    text: 'Técnica para tejer dibujos en diagonal: cada cuadrito del gráfico es un bloque de 3 cadenetas y 3 puntos altos. Empieza en una esquina y crece en diagonales.',
    steps: ['Primer bloque: 6 cad, 1 pa en la 4ª cad desde la aguja y 1 pa en cada una de las 2 siguientes.', 'Para aumentar: 6 cad, haz un bloque en ellas y sigue con 1 pd en el espacio del bloque de abajo, 3 cad y 3 pa en ese mismo espacio.', 'Para disminuir: pd por los puntos del bloque del borde hasta su espacio y sigue desde ahí.'],
  },
]
