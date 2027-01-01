function topic(i, show = false) {
  const [id, title] = themes[i]
  return card(
    pic(id, 178) +
      h(title, 3) +
      sm(
        show && i < 3
          ? ['1 misión en curso', '2 misiones en curso', '1 misión en curso'][i]
          : catalog[i].missions.length + ' misiones',
      ) +
      (show && i < 3 ? box('flag mint', ico('CirclePlay', 23)) : ''),
    'topic',
  )
}
function home(fresh = false) {
  const hero = box(
    'hero r between',
    stars(57) +
      box('wash', '') +
      c(
        tag(fresh ? 'Para empezar  ·  Órbita' : 'Sigue aquí  ·  Órbita') +
          h('Los anillos de Saturno') +
          p(fresh ? '¿Se ven igual desde todos los lados?' : 'Paso 2 de 3   ·   Cambia el punto de vista') +
          r(act(fresh ? 'Empezar el reto' : 'Continuar') + ghost('Mi ruta', 'Route'), '', 'margin-top:10px'),
      ) +
      pic('space', 460, 218),
    'height:281px',
  )
  return homebody(
    r(
      h(fresh ? '¿Qué quieres investigar?' : 'Hola, Vega') +
        (fresh ? go('Conoce a Pliegue', 'Bird') : go('En curso  ·  4', 'History')),
      'between',
    ) +
      hero +
      section('Explora por tu cuenta', ghost('Ver los 18 temas ' + ico('ArrowRight'), '')) +
      grid(
        4,
        range(4)
          .map((i) => topic(i))
          .join(''),
      ),
  )
}
add(
  'A01',
  'Inicio · volver',
  () => home(),
  'Reanudar el último paso con un toque. Las cuatro escenas se pueden abrir directamente.',
  'La tarjeta se ordena por la última acción del perfil, nunca por una racha. Continuar recupera la vista, el intento y la pista. Mi ruta abre la misión.',
  'D02 C02 A04 B01 F01 I01 K01 E12 L01',
)
add(
  'A02',
  'Primera visita',
  () => home(true),
  'Poder tocar un modelo o aceptar un reto, incluso sin crear un perfil.',
  'Vega es el alias sugerido del primer perfil local. No pedir fecha de nacimiento, ubicación ni cuenta. En una actualización, recuperar el perfil existente antes de mostrar esta vista.',
  'F01 I01 D01 A03 K01 B01 E12',
)
add(
  'A03',
  'Pliegue · ayuda opcional',
  () =>
    modal(
      home(true),
      'Conoce a Pliegue',
      ctr(
        pic('bird', 200, 146) +
          h('¡Hola, soy Pliegue!', 2) +
          p('Toca un dibujo para investigar. Si te atascas en un reto, pídeme una pista.') +
          r(go('Ver controles', 'Hand') + act('Explorar')),
      ),
    ),
  'Explicar una sola convención a demanda. Pliegue conserva su función de guía.',
  'Tocar el pájaro anima sus alas. Con menos movimiento, cambiar de pose al instante. La antigua demostración de papel se sustituye por la guía de gestos.',
  'A02 K08 B01',
)
const listRow = (a, t, sub, v = null, tail = '', total = 5, unit = 'retos') =>
  row(
    pic(a, 98, 66),
    t,
    sub,
    (v !== null
      ? c(
          sm(v + ' de ' + total + ' ' + unit) + bar((v * 100) / total),
          'tight',
          'width:166px;margin-right:28px',
        )
      : '') + (tail || ico('ChevronRight')),
  )
add(
  'A04',
  'En curso',
  () =>
    scene(
      toolbar(back('Inicio'), h('En curso', 2)),
      section('4 misiones', chips(['Recientes', 'Por tema'])) +
        card(
          [
            ['space', 'Saturno', 'Órbita · Los anillos de Saturno', 0],
            ['body', 'El brazo derecho', 'Anatomía · ¿Qué hueso gira?', 2],
            ['light', 'Los colores de la luz', 'Luz y color · Atrapa el arcoíris', 1],
            ['body', 'Los sentidos', 'Anatomía · ¿Qué oyes?', 3],
          ]
            .map(([a, t, s, v]) => listRow(a, t, s, v, go('Seguir', 'Play', 'soft')))
            .join(''),
          'tight',
        ),
    ),
  'Conservar varias investigaciones abiertas sin ocultar las demás.',
  'Cada fila agrupa una misión. Seguir reabre el reto más reciente. Tocar el título abre su ruta. Al completar la última misión, sustituir el acceso por «Ver mis logros».',
  'A01 C02 D02 I03 E06 J04',
)
const search = (val = '', suffix = '') =>
  r(
    ico('Search', 25) +
      box('fill', val || dim('Busca un tema, un objeto o una pregunta')) +
      (val ? ico('X') : '') +
      suffix,
    'card',
    'height:60px;border-radius:20px;padding:0 20px',
  )
function library(scroll = 0, count = 18) {
  return homebody(
    r(h('Temas') + sm(count + ' para explorar'), '') +
      r(box('fill', search()) + go('Filtros', 'SlidersHorizontal') + go('Ordenar', 'ArrowDownAZ')) +
      r(chips(['Todos', 'En curso', 'Por empezar', 'Terminados']) + sm('108 misiones'), 'between') +
      box(
        'fill scroller',
        grid(
          4,
          range(count)
            .map((i) => topic((i + scroll) % 18, true))
            .join(''),
        ),
      ),
    1,
  )
}
add(
  'B01',
  'Catálogo · 18 temas',
  () => library(),
  'Encontrar por imagen y nombre. Desliza la propia lámina para recorrer los 18 temas y 108 misiones de muestra.',
  'Cada tema abre el modelo. Mantener el orden al iniciar un reto. El estado se indica también con texto. Recuperar la fila visible, filtro y foco al volver.',
  'B02 B03 B04 B06 F01 I01 C01 E12 E05 L02',
)
function results(zero = false) {
  return homebody(
    r(back('Temas') + h('Buscar', 2)) +
      r(
        box('fill', search(zero ? 'Saturnoo' : 'Luna')) +
          go(zero ? 'Filtros · 2' : 'Filtros', 'SlidersHorizontal', zero ? 'soft' : ''),
      ) +
      chips(['Todo', 'Temas', 'Misiones', 'Retos', 'Objetos']) +
      (zero
        ? ctr(
            pic('bird', 140, 92) +
              h('No encuentro «Saturnoo»', 2) +
              p('Prueba con «Saturno» o mira todos los temas.') +
              r(go('Quitar filtros', 'X') + act('Buscar Saturno') + ghost('Ver temas')),
            'fill',
          )
        : c(
            section('4 resultados') +
              card(
                [
                  ['moon', 'Luna', 'Objeto · Órbita'],
                  ['space', 'La Luna y sus fases', 'Misión · Órbita'],
                  ['body', '¿Y si llevaras esta roca a la Luna?', 'Reto · Anatomía y Órbita'],
                  ['jupiter', 'Las lunas de Júpiter', 'Reto · Órbita'],
                ]
                  .map(([a, t, s]) => listRow(a, t, s))
                  .join(''),
                'tight',
                'padding:10px 24px',
              ),
          )),
    1,
  )
}
add(
  'B02',
  'Buscar · resultados mixtos',
  () => results(),
  'Llegar a una escena, misión o reto sin aprender la jerarquía.',
  'Buscar en ambos idiomas, alias y preguntas sin exigir tildes. Priorizar coincidencia exacta. La Luna lleva a la ficha del objeto. La búsqueda de un reto entra directamente en su primer paso.',
  'F03 C02 E08 B03 B04',
)
add(
  'B03',
  'Filtros combinables',
  () =>
    modal(
      library(),
      'Filtros',
      h('¿Qué te apetece hacer?', 3) +
        chips(['Tocar un modelo', 'Comparar', 'Ordenar', 'Resolver', 'Responder'], 1) +
        hr +
        h('¿Cuánto tiempo tienes?', 3) +
        chips(['Cualquiera', 'Hasta 5 min', 'Más de 5 min'], 1) +
        p('Las misiones sin conexión también funcionan sin wifi.') +
        r(go('Limpiar') + act('Ver 12 misiones'), 'between'),
      618,
    ),
  'Reducir una colección amplia sin excluir por edad.',
  'Selección múltiple dentro de actividad, una opción de tiempo. Unión dentro de cada faceta e intersección entre ellas. Mostrar un recuento de misiones distintas antes de aplicar. Cerrar descarta cambios.',
  'B05 B04 B01',
)
add(
  'B04',
  'Sin coincidencias',
  () => results(true),
  'Ofrecer una salida si una búsqueda con filtros falla.',
  'Conservar la consulta editable. Quitar filtros no la borra. Ver temas limpia ambos. Anunciar resultados una vez terminada la escritura.',
  'B01 B02 B03',
)
add(
  'B05',
  'Selección · 12 misiones',
  () =>
    homebody(
      r(back('Temas') + h('12 misiones', 2)) +
        r(
          chip('Comparar   ×', true) +
            chip('Hasta 5 min   ×', true) +
            ghost('Quitar filtros', 'X') +
            box('end', go('Filtros · 2', 'SlidersHorizontal')),
        ) +
        box(
          'fill scroller',
          card(
            [0, 2, 1, 6, 3, 7, 8, 4, 9, 10, 11, 5]
              .map((i) =>
                listRow(
                  themes[i][0],
                  catalog[i].missions[0].name,
                  themes[i][1] + ' · ' + (3 + (i % 3)) + ' min',
                ),
              )
              .join(''),
            'tight',
          ),
        ),
      1,
    ),
  'Pasar de tema a misión concreta al filtrar por tipo de actividad.',
  'Indicar la unidad en la cabecera. Los chips eliminan una condición. Al volver desde una misión, restaurar la consulta y la posición por ID.',
  'B01 B03 C02',
)
add(
  'B06',
  'Catálogo · carga y recuperación',
  () =>
    homebody(
      h('Temas') +
        r(
          ico('CloudOff', 27) +
            c(b('No se han actualizado los temas') + sm('Puedes usar los que ya tienes.'), 'tight fill') +
            go('Reintentar', 'RefreshCw'),
          'card',
        ) +
        section('En este iPad') +
        grid(
          2,
          [0, 1]
            .map((i) =>
              card(pic(themes[i][0], 340, 192) + h(themes[i][1], 2) + go('Explorar', 'Move3d', 'soft'), 'ac'),
            )
            .join(''),
        ),
      1,
    ),
  'Conservar el acceso al catálogo local si falla una actualización.',
  'Vista reducida de dos temas. En la primera carga usar siluetas estables y un único anuncio. Ante error total mantener perfil y acceso a ajustes. Nunca mostrar progreso cero por fallo de lectura.',
  'F01 I01 K05 B01',
)
const missions = (id = 0) =>
  scene(
    toolbar(back(themes[id][1]), h('Misiones', 2), tools),
    r(h(themes[id][1]) + go('Guía · Explora', 'Compass'), 'between') +
      r(
        box('fill', search().replace('Busca un tema, un objeto o una pregunta', 'Buscar en este tema')) +
          chips(['Todas', 'En curso', 'Hechas']),
      ) +
      box(
        'scroller fill',
        card(
          catalog[id].missions
            .map((m, i) =>
              listRow(
                (id === 0
                  ? ['space', 'earth', 'iss', 'jupiter', 'mars', 'moon', 'earth', 'moon']
                  : ['body', 'body', 'star', 'sound', 'micro', 'body'])[i],
                m.name,
                [
                  (id ? 'Reto 3' : 'Reto 1') + ' en curso',
                  'Preguntas',
                  'Observación',
                  'Preguntas',
                  id ? 'Reto 4 en curso' : 'Exploración',
                  'Experimento',
                  'Preguntas',
                  'Preguntas',
                ][i],
                i === 0
                  ? id
                    ? 2
                    : 0
                  : id && i === 4
                    ? 3
                    : i === 1 && !id
                      ? m.challenges.length
                      : i === 4 && !id
                        ? 1
                        : 0,
                '',
                m.challenges.length,
              ),
            )
            .join(''),
          'tight',
        ),
      ),
  )
add(
  'C01',
  'Misiones de Órbita',
  () => missions(),
  'Separar la lista de misiones del espacio manipulable. La búsqueda se limita al tema.',
  'Las aventuras se presentan como misiones. El progreso se calcula con retos distintos, incluidos los repetidos en otra ruta según su inscripción. El título de cada fila y la flecha abren el mismo destino.',
  'C02 C03 C04 C06 C07 F01',
)
function route(done = 0) {
  return scene(
    toolbar(back('Misiones'), '', tools),
    r(
      c(
        tag('Órbita   ·   Misión') +
          h('Saturno') +
          pic('space', 425, 238) +
          h(done + ' de 5 retos', 3) +
          bar(done * 20) +
          r(go('Explorar', 'Orbit') + go('Guía', 'Compass')),
        'wide',
        'width:410px',
      ) +
        c(
          featured
            .map((x, i) =>
              r(
                mark(i < done ? ico('Check') : i + 1, i < done ? 'done' : i === done ? 'now' : '') +
                  c(
                    h(x, 3) +
                      sm(
                        i < done
                          ? 'Ver hallazgo'
                          : i === done
                            ? 'Continuar  ·  ' + (i === 0 ? 'Cambia la vista' : 'Comparar fotos')
                            : ['', '', 'Experimento', 'Observación', 'Preguntas'][i],
                      ),
                    'fill tight',
                  ) +
                  ico(i === done ? 'ArrowRight' : 'ChevronRight'),
                i === done ? 'card selected' : 'card',
                'height:102px;padding:20px',
              ),
            )
            .join(''),
          'fill',
        ),
      'fill',
      'gap:70px;padding:0 25px',
    ),
  )
}
add(
  'C02',
  'Mi ruta · Saturno',
  () => route(),
  'Mostrar el siguiente reto y los demás como opciones. La ruta vive dentro de una misión.',
  'La línea activa identifica dónde seguir. Los números ordenan la propuesta sin bloquearla. El primer reto aún cuenta como cero hasta que se completa. Explorar conserva el paso pendiente.',
  'D02 D01 C03 F02 C01 C08',
)
add(
  'C03',
  'Guía por tema',
  () =>
    modal(
      route(),
      '¿Cómo quieres investigar?',
      p('Puedes cambiarlo cuando quieras en Órbita.') +
        ['Descubre', 'Explora', 'Investiga']
          .map((t, i) =>
            r(
              mark(ico(['Eye', 'Columns2', 'FlaskConical'][i])) +
                c(
                  b(t) +
                    sm(
                      [
                        'Una acción y una explicación corta.',
                        'Compara dos vistas y pide pistas.',
                        'Prueba una idea y explica qué cambió.',
                      ][i],
                    ),
                  'tight fill',
                ) +
                ico(i === 1 ? 'CircleDot' : 'Circle'),
              'inset ' + (i === 1 ? 'selected' : ''),
            ),
          )
          .join('') +
        r(sm('Tu nivel se mantiene.') + act('Aplicar'), 'between'),
      605,
    ),
  'Ajustar la profundidad por perfil y por tema, sin bloquear contenidos.',
  'Descubre y Explora corresponden al piloto. Investiga es una ampliación. Si falta una variante, explicar cuál se ofrece sin sobrescribir la preferencia. Conservar evidencia al cambiar.',
  'C02 I02 K02',
)
add(
  'C04',
  'Mi ruta · siguiente reto',
  () => route(1),
  'Distinguir la marca de resolución del acceso al hallazgo.',
  'Volver a un reto resuelto ofrece ver el resultado o repetir. Un reto válido aporta una sola vez. Si se completó sin guardar, abrir la comparación, sin fabricar una nota.',
  'J02 D09 C01 C05',
)
add(
  'C05',
  'Misión completada',
  () =>
    scene(
      toolbar(back('Misiones')),
      ctr(
        pic('medal', 215, 186) +
          tag('Misión completada') +
          h('Has investigado Saturno') +
          p('5 de 5 retos. Puedes volver a ver tus resultados.') +
          r(go('Repetir', 'RotateCcw') + act('Revisar mi ruta')) +
          ghost('Elegir otra misión', 'LayoutGrid'),
        'fill wide',
      ),
    ),
  'Cerrar la misión al resolver sus retos obligatorios. La insignia se conserva.',
  'La repetición crea otro intento. Los premios de aventuras heredadas se conceden al revisar todas sus explicaciones. Si no guardó nada, Revisar mi ruta ofrece guardar. El nuevo contenido se ofrece como extra.',
  'J01 C01 C02 J04',
)

add(
  'C06',
  'Aventura · catorce preguntas',
  () =>
    scene(
      toolbar(back('Misiones'), tag('Órbita  ·  Repetición'), tools),
      r(h('Gran viaje') + go('Explorar', 'Orbit'), 'between') +
        r(
          sm('4 de 14 preguntas revisadas') + box('fill', bar((4 / 14) * 100)) + go('Seguir', 'Play', 'soft'),
          'wide',
        ) +
        box(
          'fill scroller',
          card(
            [
              'Los años de Venus',
              'El planeta rojo',
              'La Tierra',
              'Las lunas de Júpiter',
              'El tamaño de la Luna',
              'La estación espacial',
              'El cielo de Marte',
              'El camino de la Tierra',
              'Anillos',
              'A bordo de la estación',
              'Planetas gigantes',
              'Puntos de luz',
              'El viaje de la estación',
              'Vecinos del Sol',
            ]
              .map((t, i) =>
                row(
                  mark(i < 4 ? ico('Check') : i + 1, i < 4 ? 'done' : i === 4 ? 'now' : ''),
                  t,
                  i < 4 ? 'Revisada' : i === 4 ? 'Siguiente' : 'Pregunta',
                ),
              )
              .join(''),
            'tight',
          ),
        ),
    ),
  'Reutilizar la ruta con catorce preguntas sin mostrar catorce segmentos ni limitar a cinco.',
  'Índice desplazable y cabecera fija. Al repetir conservar la medalla. Tras volver, enfocar la pregunta en curso y restaurar la posición. Títulos ilustrativos del formato.',
  'C01 E01 J06',
)
add(
  'C07',
  'Retos de campo',
  () =>
    scene(
      toolbar(back('Misiones'), tag('Órbita  ·  1 de 6 retos'), tools),
      r(h('Retos de campo') + go('Volver al mapa', 'Orbit'), 'between') +
        grid(
          2,
          [
            ['space', 'Encuentra Saturno'],
            ['jupiter', 'Ordena los planetas'],
            ['mars', 'Reconoce la superficie'],
            ['moon', 'Visita un eclipse'],
            ['iss', 'Sigue la estación'],
            ['earth', 'Busca las lunas de Júpiter'],
          ]
            .map(([a, t], i) =>
              r(
                pic(a, 121, 96) +
                  c(h(t, 3) + (i ? sm('Explorar') : status('Check', 'Estrella recogida')), 'tight fill') +
                  ico('ChevronRight'),
                'card',
                'height:157px',
              ),
            )
            .join(''),
        ),
    ),
  'Vincular las seis acciones del mapa a retos concretos.',
  'Una observación válida deja una estrella pendiente de recogida. Volver conserva el objeto. Resolver en campo y preguntar en una aventura pueden compartir escena, no recompensa.',
  'F01 E04 F06 G01 C09 E11',
)
add(
  'C08',
  'Resuelto sin guardar',
  () => route(1).replace('Ver hallazgo', 'Completado · Guardar hallazgo'),
  'Recuperar el resultado sin obligar a repetirlo.',
  'Se conserva la prueba más reciente por reto y perfil. Si hay guardado previo, ofrecer su ficha sin convertir otro intento en edición de ese guardado.',
  'D06 D07 C04',
)
add(
  'C09',
  'Campo · recoger estrella',
  () =>
    modal(
      orbit(),
      'Has encontrado Saturno',
      ctr(
        pic('space', 315, 156) +
          p('Vuelve a los retos de campo para ver qué puedes investigar ahora.') +
          act('Recoger estrella', 'Star'),
      ),
    ),
  'Premiar una observación verificada desde el mapa.',
  'Avisar con una acción cuando se cumpla la condición. La estrella se añade al confirmarla y no se vuelve a ofrecer. Cerrar la conserva pendiente.',
  'C07 J04 F01',
)
