// The interactive lesson and the board viewer share these exact states.
// "level" selects the fixture in the design catalogue only. Production uses IDs.
const scenes = {
  S01: {
    name: 'Órbita · 30 niveles',
    level: 21,
    route: true,
    goal: 'Orientarse en una ruta larga.',
    behavior:
      'Seis misiones con cinco niveles de muestra. Desplazar el índice hasta la misión activa. Mantener el foco y el nivel por ID al reordenar.',
    links: 'S02 M03 C06',
  },
  S02: {
    name: 'Los anillos de cerca',
    level: 21,
    goal: 'Descubrir que una banda aparentemente continua tiene estructura.',
    behavior:
      'La lupa y el botón Acercarme permiten llegar al detalle. Cambiar el control de ampliación por el de tiempo al llegar.',
    links: 'S03 S04',
  },
  S03: {
    name: 'Seguir un fragmento',
    level: 21,
    model: { v: 100 },
    goal: 'Distinguir fragmentos y mover el tiempo.',
    behavior:
      'Arrastrar el hielo o usar Antes y Después. El niño puede retroceder o alejar la vista sin perder lo observado.',
    links: 'S04 S05',
  },
  S04: {
    name: 'Fragmentos en órbita',
    level: 21,
    model: { v: 100, time: 100 },
    goal: 'Relacionar el movimiento individual y la impresión de banda.',
    behavior: 'Las dos observaciones habilitan el reto. Entrar al detalle por sí solo no completa el nivel.',
    links: 'S05 E01',
  },
  S05: {
    name: 'Moneda · de frente',
    level: 22,
    goal: 'Reconocer una forma familiar.',
    behavior:
      'El primer gesto vertical se detiene al cruzar el canto. Los botones de posición son equivalentes.',
    links: 'S06 S07',
  },
  S06: {
    name: 'Moneda · el canto',
    level: 22,
    model: { v: 50 },
    goal: 'Distinguir el grosor de la cara.',
    behavior: 'Levantar el dedo y volver a moverlo. No avanzar automáticamente.',
    links: 'S07 S09',
  },
  S07: {
    name: 'Moneda · reverso',
    level: 22,
    model: { v: 100, seen: [true, true] },
    goal: 'Comparar la estrella y la luna.',
    behavior: 'Se puede invertir el movimiento. La forma física del objeto se mantiene.',
    links: 'S08 S09',
  },
  S08: {
    name: 'Saturno · desde arriba',
    level: 23,
    goal: 'Trasladar la idea de la moneda a los anillos.',
    behavior:
      'La moneda y el hueco guían la mirada. Pliegue reacciona al ángulo. Oír empieza por iniciativa del niño.',
    links: 'S09 S20 S21',
  },
  S09: {
    name: 'Predicción · de canto',
    level: 23,
    model: { v: 50 },
    goal: 'Anticipar qué ocurrirá si sigue bajando.',
    behavior:
      'Canto en el centro. Aceptar óvalo, línea o continuar sin elegir. Ninguna predicción es un error.',
    links: 'S10 S11 S20 S21 S22',
  },
  S10: {
    name: 'Predicción · línea',
    level: 23,
    model: { v: 50, guess: 'line' },
    goal: 'Guardar una hipótesis revisable.',
    behavior: 'La opción marcada indica selección. Puede cambiarla hasta seguir moviendo el modelo.',
    links: 'S11 S09',
  },
  S11: {
    name: 'Contraste · desde abajo',
    level: 23,
    model: { v: 100, seen: [true, true], guess: 'line' },
    goal: 'Comprobar la predicción en la misma escena.',
    behavior:
      'La explicación depende de la elección. Permitir volver al canto sin reiniciar. El reto se abre por acción explícita.',
    links: 'S12 S09',
  },
  S12: {
    name: 'Reto · aplicar',
    level: 23,
    phase: 2,
    angle: 50,
    goal: 'Reproducir la observación desde una posición inicial común.',
    behavior:
      'El reto comienza de lado. El gesto y las posiciones cambian el ángulo del intento, independiente de la exploración.',
    links: 'S13 S14 D10',
  },
  S13: {
    name: 'Reto · nueva pista',
    level: 23,
    phase: 2,
    angle: 50,
    miss: true,
    goal: 'Ayudar sin revelar una respuesta marcada.',
    behavior:
      'Explorar de nuevo vuelve a la escena. El intento se conserva al salir, cambiar el idioma o volver al reto.',
    links: 'S11 S12 S14',
  },
  S14: {
    name: 'Hallazgo · resuelto',
    level: 23,
    phase: 3,
    goal: 'Dejar constancia del aprendizaje aunque no guarde.',
    behavior:
      'Mostrar la comparación y solo una predicción si la hubo. Siguiente continúa sin guardar. Guardar crea una instantánea del perfil.',
    links: 'S15 S16 D11 J03',
  },
  S15: {
    name: 'Hallazgo · guardado',
    level: 23,
    phase: 3,
    saved: true,
    goal: 'Revisar la predicción original y el resultado.',
    behavior:
      'Guardado confirma una escritura correcta. Desde la colección, Repasar inicia otro intento conservando esta ficha.',
    links: 'S16 S23 J01 J08',
  },
  S16: {
    name: 'Hubble · dos lupas',
    level: 24,
    model: { v: 0 },
    goal: 'Comprobar la idea con fotos reales.',
    behavior:
      'Las lupas recorren posiciones equivalentes. Comparar ambos extremos. Mantener fechas y crédito visibles.',
    links: 'S17 S18 D11',
  },
  S17: {
    name: 'Ensayo · solo tamaño',
    level: 25,
    model: { v: 9, scale: 70 },
    goal: 'Ampliar una vista sin tocar la otra.',
    behavior:
      'A queda fija. Comparar las marcas. En B el gesto horizontal cambia el tamaño y el vertical cambia el ángulo.',
    links: 'S18 S19',
  },
  S18: {
    name: 'Ensayo · dos cambios',
    level: 25,
    model: { v: 50, scale: 70, seen: [true, false] },
    goal: 'Reconocer una comparación ambigua.',
    behavior: 'No dar por comprobado el ángulo. Ofrecer igualar los tamaños manteniendo la vista.',
    links: 'S17 S19',
  },
  S19: {
    name: 'Ensayo · solo ángulo',
    level: 25,
    model: { v: 50, scale: 0, seen: [true, true] },
    goal: 'Aislar una sola variable.',
    behavior: 'Tras ambas observaciones se ofrece una pregunta de aplicación. Se puede seguir explorando.',
    links: 'S24 S01',
  },
  S20: {
    name: 'Saturno · vertical',
    level: 23,
    model: { v: 50 },
    w: 820,
    h: 1180,
    goal: 'Reordenar la misma escena al rotar.',
    behavior: 'Mantener el ángulo, las observaciones y la selección. Los controles quedan junto al dibujo.',
    links: 'S09 S22',
  },
  S21: {
    name: 'Saturn · English',
    level: 23,
    model: { v: 50 },
    en: true,
    goal: 'Cambiar de idioma sin reiniciar el modelo.',
    behavior: 'Cambiar texto, lectura y etiquetas de accesibilidad conservando los IDs y el gesto.',
    links: 'S09 S20',
  },
  S22: {
    name: 'Saturno · teléfono',
    level: 23,
    model: { v: 50 },
    w: 390,
    h: 844,
    goal: 'Mantener el modelo visible en una columna.',
    behavior:
      'Los accesos rápidos entre niveles ceden espacio. Mi ruta conserva el acceso a la misión. Permitir desplazamiento vertical.',
    links: 'S09 S20',
  },
  S23: {
    name: 'Mi hallazgo · vertical',
    level: 23,
    phase: 3,
    saved: true,
    notes: true,
    w: 820,
    h: 1180,
    goal: 'Contar el descubrimiento desde la colección.',
    behavior: 'Mostrar la ficha guardada y volver a su colección. Repasar conserva la evidencia original.',
    links: 'S15 J01 J07',
  },
  S24: {
    name: 'Misión · cinco niveles',
    level: 25,
    phase: 3,
    summary: true,
    goal: 'Invitar a demostrar el concepto a otra persona.',
    behavior:
      'Completar todos los niveles requeridos permite cerrar la misión. Guardar hallazgos es opcional. Elegir otra misión o volver a la ruta.',
    links: 'S01 J01 M02',
  },
}
const designScene = scenes[new URLSearchParams(location.search).get('board')]
