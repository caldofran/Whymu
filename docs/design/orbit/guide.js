// Copy is selected from observations, never from time spent on a page.
const inLab = () => pos >= 20 && pos <= 24
const chapterStep = () => pos + 1
function initialExperiment(n) {
  return { v: [0, 0, 0, 50, 9][n - 21], time: 0, scale: 0, guess: null, seen: [false, false] }
}
function labState() {
  const u = user()
  u.experiments ??= {}
  return (u.experiments[rec().id] ??= initialExperiment(chapterStep()))
}
function lessonResponse(n, m) {
  const { v, time, seen, scale } = m
  let heading, line, lead, tip, move, kind, goal, initial
  const set = (title, body, suggestion, caption) => {
    heading = title
    line = body
    tip = suggestion
    lead = caption
  }
  const aim = (k, value) => {
    kind = k
    goal = value
  }
  if (n === 21) {
    if (v < 34)
      set(
        T('¿Es una sola pieza?', 'Is it one piece?'),
        T(
          'Desde aquí, cada anillo parece una cinta sin cortes. Vamos a mirar una banda de cerca.',
          'Each ring looks like a continuous band from here. Let’s take a closer look.',
        ),
        T('Toca la lupa sobre el anillo.', 'Tap the magnifier on the ring.'),
        T('Vista lejana', 'Distant view'),
      )
    else if (v < 98)
      set(
        T('Mira entre las bandas', 'Look between the bands'),
        T(
          'Ahora se ven franjas y huecos. Aún estamos muy lejos para distinguir de qué están hechas.',
          'We can see stripes and gaps. We are still too far away to tell what the rings are made of.',
        ),
        T('Acércate un poco más.', 'Move a little closer.'),
        T('Ampliando', 'Zooming in'),
      )
    else if (time < 7)
      set(
        T('¡Son trozos de hielo!', 'They’re pieces of ice!'),
        T(
          'Hay muchísimos fragmentos, sobre todo de hielo. Fíjate en el que he marcado. Cada trozo sigue su propia órbita.',
          'There are countless pieces, mostly ice. Look at the one I marked. Each piece follows its own orbit.',
        ),
        T('Arrastra el trozo marcado hacia la derecha.', 'Drag the marked piece to the right.'),
        T('Detalle del anillo', 'Ring detail'),
      )
    else
      set(
        T('Viajan por separado', 'Each moves on its own'),
        T(
          'Al avanzar el tiempo, las piezas recorren sus órbitas. Desde lejos, todas juntas parecen un anillo continuo.',
          'As time passes the pieces move along their orbits. Seen from far away, together they look like one solid ring.',
        ),
        time < 42 && !seen[1]
          ? T('Sigue un poco más hacia la derecha.', 'Move a little further to the right.')
          : T('Prueba a hacer retroceder el tiempo.', 'Try turning back time.'),
        T('Fragmentos en órbita', 'Orbiting pieces'),
      )
    if (v < 98) {
      aim('v', 100)
      move = T('Acercarme', 'Zoom in')
    } else {
      aim('time', 100)
      move = T('Seguir el fragmento', 'Follow the piece')
    }
  }
  if (n === 22) {
    if (v < 12)
      set(
        T('¿Un círculo o una raya?', 'A circle or a line?'),
        T(
          'Esta moneda es redonda. Voy a mirarla contigo desde distintos sitios. Ese lugar desde el que miramos es el punto de vista.',
          'This coin is round. Let’s look at it from different places. The place we look from is called our viewpoint.',
        ),
        T('Desliza un dedo hacia abajo sobre la moneda.', 'Slide a finger down the coin.'),
        T('De frente', 'Face on'),
      )
    else if (Math.abs(v - 50) <= 3)
      set(
        T('Solo vemos el canto', 'Just the edge'),
        T(
          '¡Ahí! La estrella queda fuera de vista. Solo vemos el grosor de la moneda, que parece una raya.',
          'There! The star is out of sight. We can only see the thickness of the coin. It looks like a line.',
        ),
        T('Sigue girando para ver la otra cara.', 'Keep turning to see the other face.'),
        T('De canto', 'Edge on'),
      )
    else if (v >= 82)
      set(
        T('La moneda sigue entera', 'The same whole coin'),
        T(
          'Ahora se ve la luna de la otra cara. Lo que cambia es el ángulo desde el que miras la moneda.',
          'Now you can see the moon on the other face. What changed is the angle you look from.',
        ),
        seen[0]
          ? T('Vuelve a girarla tantas veces como quieras.', 'Try turning it as many times as you like.')
          : T('Busca la raya en la posición central.', 'Look for the thin line in the middle.'),
        T('La otra cara', 'Other face'),
      )
    else
      set(
        T('Ahora parece un óvalo', 'Now it looks oval'),
        T(
          'Al girarla, una dirección se ve cada vez más estrecha. El ancho de la moneda se mantiene.',
          'As it turns, one direction looks narrower. The width stays the same.',
        ),
        seen[0]
          ? T('Gírala hasta que veas la luna.', 'Keep turning until you see the moon.')
          : T('Prueba a ponerla de canto.', 'Try turning it edge on.'),
        T('Vista inclinada', 'Tilted view'),
      )
    aim('v', seen[0] ? 100 : 50)
    move = seen[0] ? T('Ver la otra cara', 'See the other face') : T('Poner de canto', 'Turn edge on')
  }
  if (n === 23) {
    if (Math.abs(v - 50) <= 3)
      set(
        T('¡Casi desaparecen!', 'Almost invisible!'),
        T(
          'Miras justo de canto. Los anillos son tan finos que parecen una línea. Mira la moneda de la esquina. Le pasa lo mismo.',
          'You’re looking edge on. The rings are so thin they look like a line. Look at the coin in the corner. It does the same thing.',
        ),
        T('Sigue bajando hasta pasar al otro lado.', 'Keep moving down to the other side.'),
        T('De lado', 'Edge on'),
      )
    else if (v > 70)
      set(
        T('Vuelve a abrirse el hueco', 'The gap opens again'),
        T(
          'Ahora ves los anillos desde abajo. El óvalo vuelve a aparecer. Las piezas han estado ahí todo el tiempo.',
          'Now you see the rings from below. The oval comes back. The pieces were there all along.',
        ),
        seen[0]
          ? T('Compara esta vista con la de arriba.', 'Compare this view with the one from above.')
          : T('Coloca la vista en el centro para ver el canto.', 'Move to the middle to see the edge.'),
        T('Desde abajo', 'From below'),
      )
    else if (v > 53)
      set(
        T('El hueco vuelve a abrirse', 'The gap is opening again'),
        T(
          'Ya has pasado el canto. Fíjate en cómo vuelve a abrirse el óvalo bajo el planeta.',
          'You have passed the edge. Watch the oval open up again below the planet.',
        ),
        T('Sigue bajando para ver el otro lado.', 'Keep moving down to see the other side.'),
        T('Vista inclinada', 'Tilted view'),
      )
    else if (v >= 15)
      set(
        T('El hueco se estrecha', 'The gap gets narrower'),
        T(
          'Los anillos están en una capa muy fina. Cuanto más cerca estás del canto, menos espacio ves entre sus bordes.',
          'The rings form a very thin layer. The closer you get to the edge, the less space you see between the edges.',
        ),
        T('Mueve la vista hacia la marca central.', 'Move the view to the middle mark.'),
        T('Vista inclinada', 'Tilted view'),
      )
    else
      set(
        T('¿Pueden esconderse?', 'Can the rings hide?'),
        T(
          'Fíjate en el hueco que he marcado junto a Saturno. Como en la moneda, la forma que ves depende de dónde miras.',
          'Look at the gap I marked next to Saturn. Just like the coin, the shape you see depends on where you look from.',
        ),
        T('Arrastra el planeta hacia abajo. Sigue el hueco.', 'Drag down on the planet. Watch the gap.'),
        T('Desde arriba', 'From above'),
      )
    aim('v', seen[0] ? 100 : 50)
    move = seen[0] ? T('Mirar desde abajo', 'Look from below') : T('Mirar de lado', 'Look edge on')
  }
  if (n === 24) {
    const a = v <= 22,
      b = v >= 78
    if (!a && !b)
      set(
        T('Dos fotos, un planeta', 'Two photos, one planet'),
        T(
          'El telescopio Hubble fotografió Saturno en dos fechas. Las dos lupas se mueven juntas para comparar la misma zona.',
          'The Hubble telescope photographed Saturn on two dates. Both magnifiers move together so we can compare the same area.',
        ),
        T('Arrastra la lupa hacia una punta del anillo.', 'Drag the magnifier toward a tip of the ring.'),
        T('Centro', 'Centre'),
      )
    else
      set(
        a
          ? T('¿Ves los dos bordes?', 'Can you see both edges?')
          : T('Una línea muy fina', 'A very thin line'),
        a
          ? T(
              'En diciembre, en la foto de arriba, hay un hueco oscuro entre dos bordes. En mayo apenas se distinguen.',
              'In December, in the top picture, there is a dark gap between two edges. In May they are barely visible.',
            )
          : T(
              'En la foto de mayo vemos los anillos casi de canto. El óvalo de diciembre parece haberse cerrado.',
              'In the May photo we see the rings almost edge on. The oval from December seems to have closed.',
            ),
        seen[0] && seen[1]
          ? T(
              'La luz cambia, pero lo que comparamos es la forma.',
              'The light changes, but we are comparing shape.',
            )
          : T(
              'Lleva la lupa a la otra punta para comprobarlo.',
              'Take the magnifier to the other tip to check.',
            ),
        a ? T('Extremo izquierdo', 'Left tip') : T('Extremo derecho', 'Right tip'),
      )
    aim('v', seen[0] ? 100 : 0)
    move = seen[0] ? T('Ver la derecha', 'See the right tip') : T('Ver la izquierda', 'See the left tip')
  }
  if (n === 25) {
    const zoom = scale > 5,
      angle = Math.abs(v - 9) > 4,
      changed = Math.abs(v - 50) < 23
    if (zoom && angle)
      set(
        T('Han cambiado dos cosas', 'Two things changed'),
        T(
          'Has movido la cámara y también has ampliado el planeta. Así cuesta saber qué hizo que el óvalo se cerrara.',
          'You moved the camera and also zoomed in. Now it’s hard to tell what made the oval close.',
        ),
        T('Iguala los tamaños y conserva la vista.', 'Match the sizes and keep this view.'),
        T('Dos cambios', 'Two changes'),
      )
    else if (zoom)
      set(
        T('Más grande, misma forma', 'Bigger, same shape'),
        T(
          'Al acercarte aumenta el tamaño de todo el planeta. El hueco y el óvalo también crecen. El ángulo sigue igual.',
          'Zooming in makes the whole planet larger. The gap and the oval grow too. The angle stays the same.',
        ),
        scale < 35 && !seen[0]
          ? T('Amplía un poco más. Mira la marca bajo B.', 'Zoom in a little more. Look at the mark under B.')
          : T(
              'Devuelve el tamaño al inicio y cambia solo la vista.',
              'Reset the size and change only the view.',
            ),
        T('Solo tamaño', 'Size only'),
      )
    else if (angle && changed)
      set(
        T('Mismo ancho, otro ángulo', 'Same width, new angle'),
        T(
          'Las dos marcas miden lo mismo. En B el óvalo se ve más fino. El único cambio es desde dónde miramos.',
          'The two marks show the same width. In B the oval looks thinner. Only the viewpoint changed.',
        ),
        seen[0]
          ? T('Ya puedes explicar por qué cambia la forma.', 'Now you can explain why the shape changes.')
          : T('Prueba también a cambiar solo el tamaño.', 'Try changing only the size too.'),
        T('Solo ángulo', 'Angle only'),
      )
    else
      set(
        T('¿Qué cambia la forma?', 'What changes the shape?'),
        T(
          'A es la referencia. Tú controlas B. Vamos a cambiar una cosa cada vez para saber qué efecto tiene.',
          'A is the reference. You control B. Let’s change just one thing at a time to see what it does.',
        ),
        seen[0]
          ? T('Desliza un dedo hacia abajo sobre B.', 'Slide one finger down on B.')
          : T('Desliza un dedo hacia la derecha sobre B.', 'Slide one finger to the right on B.'),
        angle ? T('Solo ángulo', 'Angle only') : T('Misma vista', 'Same view'),
      )
    if (zoom && angle) {
      aim('scale', 0)
      move = T('Igualar tamaños', 'Match sizes')
    } else if (!seen[0]) {
      aim('magnify', 100)
      move = T('Ampliar solo B', 'Enlarge B only')
    } else if (zoom) {
      aim('scale', 0)
      move = T('Igualar tamaños', 'Match sizes')
    } else {
      aim('v', 50)
      move = T('Cambiar la vista', 'Change view')
    }
  }
  if (n === 23) {
    if (Math.abs(v - 50) <= 3) {
      line = T(
        'Miras los anillos de canto. Son tan finos que parecen una línea, igual que la moneda.',
        'You are looking edge on. The rings are so thin they look like a line, just like the coin.',
      )
      tip = m.guess
        ? T('Baja un poco más para probar tu idea.', 'Move a little lower to test your idea.')
        : T('Si sigues bajando, ¿qué forma verás?', 'If you move lower, what shape will you see?')
    }
    if (v > 70 && m.guess) {
      line =
        m.guess === 'oval'
          ? T(
              'Tal como pensabas, vuelve a verse un óvalo. La vista cambió y las piezas siguen ahí.',
              'As you thought, the oval is back. The view changed and the pieces are still there.',
            )
          : T(
              'Esperabas una línea. Desde aquí vuelve a verse el óvalo porque ya no miras de canto.',
              'You expected a line. The oval is visible again because you are no longer looking edge on.',
            )
      tip = T(
        'Vuelve al centro y comprueba la diferencia.',
        'Go back to the middle and check the difference.',
      )
    }
  }
  return { heading, line, lead, tip, move, kind, goal }
}
function recordObservation(n, m) {
  const { v, seen } = m
  if (n === 21) {
    if (v === 100) seen[0] = true
    if (m.time >= 42) seen[1] = true
  } else if (n === 22 || n === 23) {
    if (Math.abs(v - 50) <= 3) seen[0] = true
    if (v >= (n === 22 ? 82 : 71)) seen[1] = true
  } else if (n === 24) {
    if (v <= 22) seen[0] = true
    if (v >= 78) seen[1] = true
  } else {
    if (m.scale >= 35 && Math.abs(v - 9) <= 4) seen[0] = true
    if (m.scale <= 5 && Math.abs(v - 50) < 23) seen[1] = true
  }
}
const topics = () => lessons.slice(20, 25).map((level) => level[lang].title)
const goals = () => [
  [T('Ampliar', 'Zoom in'), T('Seguir el hielo', 'Track the ice')],
  [T('Ver el canto', 'See the edge'), T('Dar la vuelta', 'Flip it over')],
  [T('Ver la línea', 'Find the line'), T('Ver el otro lado', 'See the other side')],
  [T('Punta izquierda', 'Left tip'), T('Punta derecha', 'Right tip')],
  [T('Solo tamaño', 'Size only'), T('Solo ángulo', 'Angle only')],
]
