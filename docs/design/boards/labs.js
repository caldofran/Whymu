const labhead = (title, origin = 'Inicio') =>
  toolbar(back(origin), h(title, 2), r(go('EN', '', 'sq') + audioBtn + profile(), 'tight'))
const actions = (arr, k = 0) => r(arr.map(([a, i], j) => go(a, i, j === k ? 'soft' : '')).join(''), 'jc')
const floating = (s, x, y, cl = '') =>
  box('floating ' + cl, s, `left:${x}%;top:${y}%;transform:translate(-50%,-50%)`)
const located = (a, x, y, w, t = '') =>
  floating(ctr(pic(a, w, w * 0.82) + (t ? box('label', t) : ''), 'tight'), x, y)
const field = (s, w = '') => box('scene-bg fill', stars(88) + s, w)
function solar() {
  let orbits = svg(
    `<g transform="rotate(-16 50 320)">${[195, 320, 456, 610, 780, 964, 1133].map((x) => `<ellipse cx="50" cy="320" rx="${x}" ry="${x * 0.47}" fill="none" stroke="#90bdf4" stroke-opacity=".23" stroke-width="1.5"/>`).join('')}</g>`,
    '0 0 1096 530',
  )
  return field(
    orbits +
      floating(dotSun(), 2, 52) +
      located('venus', 20, 39, 65, 'Venus') +
      located('earth', 34, 60, 130, 'Tierra') +
      located('mars', 45, 29, 60, 'Marte') +
      located('jupiter', 60, 54, 151, 'Júpiter') +
      located('space', 79, 28, 192, 'Saturno') +
      located('neptune', 91, 65, 87, 'Neptuno') +
      box('floating', sm('Mapa ilustrado  ·  Tamaños y distancias adaptados'), 'bottom:18px;left:22px') +
      box('floating', r(sq('Minus') + sq('Plus') + sq('Focus')), 'bottom:15px;right:17px'),
  )
}
const dotSun = () =>
  box(
    '',
    '',
    'width:220px;height:220px;background:radial-gradient(circle at 30% 36%,#fff5b4,#ffc44d 58%,#ff7e42);box-shadow:0 0 80px #ffae42aa;border-radius:100%',
  )
const dock = () =>
  r(
    go('Objetos', 'List') +
      r(
        sq('Rewind') +
          go('29 dic 2026   ·   17:20', 'Clock3') +
          sq('Pause') +
          sq('FastForward') +
          go('Ahora', 'Radio', 'soft'),
        'tight',
      ) +
      go('Misiones', 'Route', 'main'),
    'between',
  )
const orbit = () =>
  scene(
    labhead('Órbita'),
    actions([
      ['Sistema solar', 'Orbit'],
      ['Eventos', 'CalendarDays'],
      ['Estación', 'Satellite'],
      ['Cielo', 'Telescope'],
      ['En mi mesa', 'Box'],
    ]) +
      solar() +
      dock(),
  )
const infoSplit = (canvas, t, w = 374) =>
  r(canvas + card(t, '', 'width:' + w + 'px;gap:17px'), 'fill', 'align-items:stretch;gap:18px')
const clockDock = r(
  go('Objetos', 'List') +
    go('29 dic 2026   ·   17:20', 'Clock3') +
    go('Ver sistema solar', 'Orbit') +
    go('Misiones', 'Route', 'main'),
  'between',
)
function obj(moon = false) {
  return scene(
    labhead(moon ? 'Luna' : 'Saturno', moon ? 'Buscar' : 'Órbita'),
    infoSplit(
      field(
        located(moon ? 'moon' : 'space', 50, 47, moon ? 392 : 633) +
          floating(r(sq('Minus') + sq('Plus') + go('Centrar', 'Focus')), 50, 91) +
          box('floating', chip('Modelo 3D'), 'top:18px;left:18px'),
      ),
      r(tag('Ficha  ·  ' + (moon ? 'Satélite' : 'Planeta')) + sq('ChevronDown'), 'between') +
        h(moon ? 'Luna' : 'Saturno') +
        p(
          moon
            ? 'Gira la Luna. Busca una zona con cráteres y acércala.'
            : 'Gira el planeta. ¿Desde dónde se ven más finos sus anillos?',
        ) +
        r(go('Escuchar', 'Volume2') + sq('Bookmark')) +
        hr +
        h('Puedes probar', 3) +
        row(
          ico(moon ? 'Earth' : 'Orbit'),
          moon ? 'Visitar la Tierra' : 'Ver los anillos',
          'Explora sin pasos',
        ) +
        box('push', act(moon ? 'Ir a las fases' : 'Volver al reto')),
    ) + clockDock,
  )
}
add(
  'F01',
  'Sistema solar',
  orbit,
  'Entrar directamente en el mapa. Los cinco instrumentos pertenecen a Órbita.',
  'Tocar un nombre y un objeto lleva a la misma ficha. Al soltar un arrastre, no seleccionar. Botones equivalentes a zoom y centrado. Reloj exclusivo de esta sala.',
  'F02 F04 F05 F06 G01 H01 H03 C01 A01',
)
add(
  'F02',
  'Saturno · desde el reto',
  () => obj(),
  'Inspeccionar el planeta sin perder el punto de retorno al reto.',
  'Con origen libre, el botón dice «Empezar el reto». Plegar la ficha deja una pastilla para recuperarla. Al cerrar el tema descargar su escena 3D y serializar cámara.',
  'D02 F01 F04 F05 C01 F09 L08',
)
add(
  'F03',
  'Ficha · llegada desde Buscar',
  () => obj(true),
  'Llegar directamente a la Luna y poder volver a la consulta.',
  'En escucha, el botón cambia a Pausar. Idioma conserva zoom y objeto. Marcar guarda un acceso al objeto en el pasaporte, distinto de resolver un reto.',
  'B02 F01 J01',
)
add(
  'F04',
  'Objetos y satélites',
  () =>
    modal(
      orbit(),
      'Objetos',
      search('') +
        chips(['Todos', 'Planetas', 'Lunas', 'Estación']) +
        box(
          'scroller',
          grid(
            2,
            [
              ['earth', 'Tierra'],
              ['moon', 'Luna'],
              ['mars', 'Marte'],
              ['jupiter', 'Júpiter'],
              ['space', 'Saturno'],
              ['neptune', 'Neptuno'],
              ['iss', 'Estación'],
            ]
              .map(([a, t]) => r(pic(a, 87, 68) + b(t), 'inset'))
              .join(''),
          ),
          'height:370px',
        ),
      660,
    ),
  'Dar acceso por lista a objetos fuera de plano o pequeños.',
  'Buscar sin reencuadrar hasta elegir. Agrupar lunas por planeta. Cerrar recupera el último foco. El conjunto real lo aporta el catálogo existente.',
  'F02 F03 G01',
)
add(
  'F05',
  'Reloj · viajar y pausar',
  () =>
    modal(
      orbit(),
      'Viajar en el tiempo',
      status('Pause', 'Simulación en pausa', 'gold') +
        r(
          go('12', 'Calendar') +
            go('Agosto', '', '', 'ChevronDown') +
            go('2026', '', '', 'ChevronDown') +
            go('17:20', 'Clock'),
          'jc',
        ) +
        h('¿Cuánto avanzamos?', 3) +
        chips(['1 hora', '1 día', '1 mes', '1 año'], 1) +
        r(go('Atrás', 'SkipBack') + go('Reproducir', 'Play') + go('Adelante', 'SkipForward'), 'jc') +
        p('Mueve los planetas en el tiempo. Vuelve a Ahora cuando quieras.') +
        r(go('Ahora', 'Radio') + act('Ver el mapa'), 'between'),
      655,
    ),
  'Viajar por el modelo sin alterar la fecha real del iPad.',
  'Limitar a 1900–2100. Ofrecer fecha, hora, sentido, pausa y velocidad. La fecha viaja con la escena. Ahora cancela la simulación. El cielo manual usa su propio reloj real.',
  'F01 F06 G06',
)
const events = () =>
  scene(
    labhead('Eventos', 'Órbita'),
    r(h('Calendario del cielo') + chips(['Próximos', 'Pasados', 'Mis avisos']), 'between') +
      chips(['Todo', 'Eclipses', 'Alineaciones', 'Tránsitos']) +
      card(
        [
          ['06 feb', 'Eclipse anular de Sol'],
          ['20 feb', 'Eclipse penumbral de Luna'],
          ['18 jul', 'Eclipse penumbral de Luna'],
          ['02 ago', 'Eclipse total de Sol'],
        ]
          .map(([d, t], i) =>
            row(
              ctr(b(d) + sm('2027'), 'inset tight', 'width:106px;padding:8px') +
                pic(i === 1 || i === 2 ? 'moon' : eclipse(), 104, 74),
              t,
              'Ver el modelo',
              r(sq(i === 1 ? 'BellRing' : 'Bell') + ico('ChevronRight')),
            ),
          )
          .join(''),
        'tight',
      ) +
      sm('Un aviso recuerda la hora del evento. Puede que no se vea desde tu ciudad.'),
  )
const eclipse = () => svg(dot(0, 0, 85, '#ffe694') + dot(0, 0, 75, '#1b2435'), '-100 -100 200 200')
add(
  'F06',
  'Calendario y avisos',
  events,
  'Distinguir eventos pasados, próximos y recordatorios activos.',
  'La campana solo se ofrece si aún se puede avisar. Mostrar la hora local y la referencia universal al abrir el evento. Mis avisos vacío enlaza a Próximos.',
  'F07 F08 K06 F01',
)
add(
  'F07',
  'Evento · explicación fija',
  () =>
    scene(
      labhead('Eclipse anular de Sol', 'Eventos'),
      infoSplit(
        field(located(eclipse(), 50, 45, 370) + floating(chip('Vista ilustrada', true, 'Eye'), 50, 86)),
        tag('6 de febrero de 2027') +
          h('Un anillo de luz', 2) +
          p('En el dibujo, la Luna cubre el centro del Sol. Mira el borde que queda libre.') +
          go('Avisarme', 'Bell') +
          hr +
          h('En el mapa', 3) +
          p('El dibujo se queda aquí aunque muevas el reloj del mapa.') +
          box('push', act('Ver en el mapa')),
      ) + dim('Modelo ilustrativo  ·  Nunca mires directamente al Sol.'),
    ),
  'Separar el diagrama fijo del momento del evento y el mapa que cambia con el reloj.',
  'Al mover el tiempo, ofrecer «Volver al evento». En alineaciones añadir línea discontinua y descripción. No predecir la visibilidad desde una ubicación.',
  'F08 F05 F01',
)
add(
  'F08',
  'Recordatorio de eclipse',
  () =>
    modal(
      events(),
      'Aviso en este iPad',
      r(pic(eclipse(), 115, 80) + c(b('Eclipse anular de Sol') + sm('6 de febrero de 2027'), 'tight')) +
        p('Te avisaremos una hora antes del máximo. Puede que no se vea desde tu ciudad.') +
        r(go('Cancelar') + act('Activar aviso', 'Bell'), 'between'),
    ),
  'Pedir notificaciones al activar el primer aviso y explicar su alcance.',
  'Después de aceptar el diálogo de sistema, confirmar la programación. Si ya existe, ofrecer desactivar. Si se deniega, conservar el calendario y explicar cómo abrir Ajustes.',
  'K06 F06 F07',
)
add(
  'F09',
  'Ficha plegada',
  () =>
    scene(
      labhead('Saturno', 'Órbita'),
      field(
        located('space', 50, 49, 784) +
          box('floating', go('Saturno   ·   Ver ficha', 'ChevronUp'), 'bottom:21px;left:25px') +
          box('floating', r(sq('Minus') + sq('Plus') + sq('Focus')), 'bottom:21px;right:24px'),
      ) + clockDock,
    ),
  'Ampliar el área manipulable sin perder la salida.',
  'El título recupera la ficha. La selección, el encuadre y la hora permanecen estables. El estado plegado no se aplica a avisos de error.',
  'F02 F01',
)
const issbar = (k = 0) =>
  actions(
    [
      ['Trayectoria', 'Globe'],
      ['Ver estación', 'Satellite'],
      ['Historia', 'History'],
      ['Preguntas', 'CircleHelp'],
    ],
    k,
  )
const issGlobe = () =>
  field(
    located('earth', 50, 49, 605) +
      floating(pic('iss', 152, 103), 71, 22) +
      floating(
        box('', '', 'width:16px;height:16px;background:#ffca76;border:2px solid white;border-radius:20px'),
        66,
        34,
      ) +
      box('floating', go('Ampliar trayectoria', 'Expand'), 'bottom:22px;left:22px'),
  )
const iss = (demo = false) =>
  scene(
    labhead('Estación espacial', 'Órbita'),
    issbar() +
      infoSplit(
        issGlobe(),
        status(
          demo ? 'CloudOff' : 'Radio',
          demo ? 'Órbita de demostración' : 'Posición estimada',
          demo ? 'gold' : 'mint',
        ) +
          h('Estación espacial', 2) +
          p(
            demo
              ? 'Los datos son antiguos. Puedes probar el recorrido de ejemplo.'
              : 'El punto bajo la estación se mueve sobre la Tierra.',
          ) +
          hr +
          sm(demo ? 'Sin datos recientes' : 'Fuente · CelesTrak') +
          b(demo ? 'Recorrido de ejemplo' : '29 dic 2026 · 17:20 UTC') +
          sm(demo ? 'No muestra su posición actual.' : 'Datos del 29 dic · 13:15 UTC') +
          box('push', go(demo ? 'Actualizar datos' : 'Ver los datos', demo ? 'RefreshCw' : 'Info')),
      ) +
      r(
        go('Ahora', 'Clock3') +
          sm('Modelo ilustrado  ·  Altura y tamaño adaptados') +
          go('Preguntas', 'Route', 'main'),
        'between',
      ),
  )
add(
  'G01',
  'ISS · estimación',
  () => iss(),
  'Mostrar la procedencia de la posición, la hora representada y la fecha de los datos.',
  'Horarios ficticios de diseño. Aplicar los límites existentes. Al entrar desde orbita://iss hidratar primero el perfil y conservar la salida a Órbita. Sin reloj alterado en Cielo.',
  'G02 G03 G04 G05 G06 E01 L09',
)
add(
  'G02',
  'ISS · datos antiguos',
  () => iss(true),
  'Diferenciar una demostración de una estimación con texto, icono y tono.',
  'Con datos válidos en caché, seguir estimando. Fuera de ventana mostrar demostración. Intentar la fuente alternativa antes de ofrecer reintento. Evitar saltos de cámara al actualizar.',
  'G01 G05 G06',
)
add(
  'G03',
  'ISS · inspección 3D',
  () =>
    scene(
      labhead('Estación espacial', 'Órbita'),
      issbar(1) +
        field(
          located('iss', 50, 41, 575) +
            floating(r(sq('Minus') + go('Girar', 'Rotate3d') + sq('Plus') + go('Centrar', 'Focus')), 50, 90),
        ) +
        sm('Modelo actual simplificado  ·  Gira con un dedo o usa los botones.'),
    ),
  'Girar y acercar el modelo independientemente del mapa terrestre.',
  'Seleccionar no activa la cámara del dispositivo. Ofrecer incrementos para teclado y VoiceOver. Mantener fecha al volver al mapa.',
  'G01 G04',
)
add(
  'G04',
  'ISS · historia',
  () =>
    scene(
      labhead('Estación espacial', 'Órbita'),
      issbar(2) +
        r(
          c(
            [
              ['20 nov 1998', 'Despega Zarya'],
              ['2 nov 2000', 'Llega la Expedición 1'],
              ['10 feb 2010', 'Llega la cúpula'],
            ]
              .map(([d, t], i) => card(sm(d) + h(t, 3), i === 0 ? 'selected' : ''))
              .join(''),
            '',
            'width:392px',
          ) +
            card(
              pic('iss', 376, 223) +
                h('Despega Zarya', 2) +
                p('Un cohete llevó al espacio la primera pieza de la estación.') +
                sm('El dibujo muestra la estación moderna.') +
                act('Viajar a este momento'),
              'ac center fill',
            ),
          'fill wide',
        ),
    ),
  'Ver tres hitos históricos sin sugerir que el modelo moderno existía entonces.',
  'Saltar a la fecha del hito. Si la hora cambia, permitir restaurar el hito o seguir la ISS ahora.',
  'G01 G06 F05',
)
function track() {
  return svg(
    `<g stroke="#3b5376" stroke-width="1">${range(12)
      .map((i) => `<path d="M${90 * i} 0v420 M0 ${i * 60}h1080"/>`)
      .join('')}</g>` +
      path(
        'M0 180L110 80 165 80 194 127 278 166 248 213 300 236 360 265 279 385 242 290 222 208 161 164 112 176Z M419 143L530 61 723 80 966 60 897 127 824 129 760 214 708 184 665 235 595 150 533 161 605 233 533 346 483 261 422 237Z M847 310L906 255 960 295 935 333Z',
        '#355880',
      ) +
      path('M0 326C176 327 216 85 405 85 S709 336 874 336Q967 338 1080 230', '#68e4d3', 5) +
      dot(405, 85, 11, '#ffcb83', 'stroke="#fff" stroke-width="3"'),
    '0 0 1080 420',
  )
}
add(
  'G05',
  'ISS · trayectoria ampliada',
  () =>
    scene(
      labhead('Trayectoria', 'Estación'),
      r(
        chip('Ejemplo ilustrado', true) +
          sm('29 dic 2026  ·  17:20 UTC') +
          box('end', go('Ciudad de referencia', 'MapPin')),
      ) +
        field(
          track() + box('floating', r(sq('Minus') + sq('Plus') + sq('Focus')), 'bottom:18px;right:18px'),
        ) +
        r(
          status('MapPin', 'Punto bajo la estación', 'gold') +
            sm('La distancia se mide sobre la superficie de la Tierra.'),
          'between',
        ),
    ),
  'Ampliar el recorrido terrestre con referencia manual de ciudad.',
  'Mapa y trazo son esquemáticos en esta lámina. En producto usar la proyección real, hora y origen de datos, distancia superficial y texto accesible. Ciudad manual sin permiso.',
  'G01 H02',
)
add(
  'G06',
  'ISS · antes del lanzamiento',
  () =>
    modal(
      iss(true),
      'La estación aún no existía',
      r(
        pic('iss', 151, 102) +
          p('Has viajado a 1985. La primera pieza despegó en 1998.').replace('<p>', '<p class="fill">'),
      ) + r(go('Seguir en 1985') + act('Ir al lanzamiento'), 'between'),
    ),
  'Explicar la ausencia de la ISS antes del primer hito.',
  'Ocultar el modelo en la escena histórica. Mantener la fecha si se cancela. Ir al lanzamiento abre el primer hito con modelo moderno identificado.',
  'G04 F05',
)

const sky = () =>
  scene(
    labhead('Cielo', 'Órbita'),
    r(
      go('Madrid', 'MapPin') + chip('Ahora', true, 'Clock') + box('end', chips(['Manual', 'Con movimiento'])),
      '',
    ) +
      field(
        svg(
          path('M0 460Q520 273 1100 460V542H0Z', '#1e384a') +
            path('M0 460Q520 273 1100 460', '#6091af', 2) +
            path('M550 48V442 M120 255H980', '#54678b', 1, 'stroke-dasharray="6 14"'),
          '0 0 1100 520',
        ) +
          located('moon', 31, 30, 78, 'Luna') +
          located('mars', 71, 43, 33, 'Marte') +
          floating(ico('Scan', 66), 50, 50) +
          floating(r(b('SE') + b('Sur') + b('SO'), 'between', 'width:740px'), 50, 83),
      ) +
      r(
        go('Orientación', 'Compass') +
          sm('Ejemplo de mapa  ·  El Sol está oculto') +
          go('Buscar objeto', 'Search'),
        'between',
      ),
  )
add(
  'H01',
  'Cielo · modo manual',
  sky,
  'Explorar el cielo actual sin pedir permisos al entrar.',
  'El gráfico de diseño no representa una posición real. Elegir ciudad o mover orientación manualmente. El modo asistido solicita sensores en contexto. No apuntar al Sol.',
  'H02 K06 F04 F01',
)
add(
  'H02',
  'Ciudad y coordenadas',
  () =>
    modal(
      sky(),
      '¿Desde dónde miras?',
      search('Madrid') +
        row(ico('MapPin'), 'Madrid', 'España', ico('CircleCheck')) +
        r(go('Latitud  40,42°') + go('Longitud  −3,70°')) +
        p('También puedes escribir las coordenadas o usar tu ubicación una vez.') +
        r(go('Usar ubicación', 'LocateFixed') + act('Usar Madrid'), 'between'),
      618,
    ),
  'Dar una alternativa manual a la localización.',
  'Admitir coordenadas con signo y decimal local. Validar ±90 y ±180. Si se deniega permiso, mantener el modo manual. No adjuntar posición privada a un hallazgo.',
  'H01 K06 G05',
)
const preview = () =>
  scene(
    labhead('En mi mesa', 'Órbita'),
    infoSplit(
      field(
        located('space', 50, 44, 525) +
          floating(r(sq('Minus') + go('Girar', 'Rotate3d') + sq('Plus')), 50, 86),
      ),
      tag('Vista previa') +
        h('Saturno') +
        p('Gira el modelo aquí o colócalo sobre una mesa usando la cámara.') +
        go('Otro objeto', 'List') +
        hr +
        sm('Puedes seguir explorando sin usar la cámara.') +
        box('push', act('Usar cámara', 'Camera')),
    ) + sm('Modelo 3D  ·  Tamaño adaptado'),
  )
add(
  'H03',
  'Mesa · sin cámara',
  preview,
  'Previsualizar un objeto en 3D antes del permiso.',
  'Comprobar soporte. Si no está disponible, mantener la vista 3D y describir el límite en vez de pedir permisos. Cancelar restaura la previsualización.',
  'H04 K06 F04 F01',
)
function table(placed = false) {
  return scene(
    labhead('En mi mesa', 'Vista previa'),
    box(
      'scene-bg fill',
      svg(
        path('M0 0H1100V650H0Z', '#495165') +
          path('M0 0H600V280H0Z', '#687886') +
          path('M650 0H1080V240H650Z', '#8c9fad') +
          path('M0 650L190 277H917L1100 650Z', '#b78e71') +
          path('M0 650H1100L917 277Z', '#a67d65') +
          path('M320 535L411 355H694L783 535Z', '#e7fff9', 4, 'stroke-dasharray="19 13"'),
        '0 0 1100 650',
      ) +
        floating(
          chip(placed ? 'Toca un planeta para verlo' : 'Busca una mesa despejada', true, 'Scan'),
          50,
          11,
        ) +
        (placed ? located('space', 50, 48, 455) : floating(ico('Scan', 83), 50, 64)) +
        floating(
          r(
            go('Salir', 'X') +
              (placed
                ? sq('Minus') + sq('Plus') + go('Girar', 'Rotate3d') + go('Recolocar', 'Move')
                : act('Colocar aquí', 'Box')),
          ),
          50,
          90,
        ),
    ) + sm('Cámara   ·   ' + (placed ? 'Modelo colocado' : 'Superficie detectada')),
  )
}
add(
  'H04',
  'Mesa · detectar superficie',
  () => table(),
  'Buscar una superficie despejada y mostrar el área detectada antes de colocar.',
  'La imagen es un esquema de la cámara. Hasta encontrar la superficie, indicar cómo mover el iPad y ocultar la acción Colocar. Al interrumpir, ofrecer recalibrar o salir.',
  'H05 H03',
)
add(
  'H05',
  'Mesa · objeto colocado',
  () => table(true),
  'Manipular con dos dedos o con controles discretos de tamaño y giro.',
  'No confundir un gesto de giro con una selección. Recuperar la vista previa al salir y detener la cámara. Si se pierde el anclaje, volver a detectar superficie.',
  'H03 H04',
)
function silhouette() {
  return svg(
    dot(145, 53, 36, '#9bacc9') +
      path(
        'M145 98v55 M87 135L145 123 206 135 229 207 245 281 M121 279L109 467 87 479 M169 279L181 467 203 479',
        '#95a9c5',
        35,
      ) +
      path('M85 117Q146 97 205 117L189 209 198 272Q145 318 91 272L98 209Z', '#8298b8') +
      path('M85 136L62 208 48 281', '#5ce5d2', 38) +
      dot(63, 207, 14, '#0e3340', 'stroke="white" stroke-width="4"') +
      path('M63 207L20 157H-83', '#fff', 2),
    '-100 0 406 500',
  )
}
const bodyRoom = () =>
  scene(
    labhead('Anatomía'),
    infoSplit(
      field(
        floating(pic(silhouette(), 500, 528), 46, 49) +
          floating(chip('Brazo derecho', true), 26, 29) +
          floating(r(sq('Minus') + sq('Plus') + go('Girar', 'Rotate3d') + sq('Focus')), 50, 93),
      ),
      tag('Modelo del cuerpo') +
        h('Elige una parte', 2) +
        p('Toca el brazo iluminado o elige su nombre.') +
        row(pic('body', 93, 69), 'Brazo derecho', 'Disponible') +
        sm('De momento puedes explorar el brazo derecho hasta la muñeca.') +
        box('push', act('Ver el brazo')),
    ) + r(go('Guía · Explora', 'Compass') + sm('Vista esquemática') + go('Misiones', 'Route'), 'between'),
  )
add(
  'I01',
  'Anatomía · selección',
  bodyRoom,
  'Elegir el brazo por dibujo o por nombre. Mostrar qué parte está disponible.',
  'La vista frontal coloca la derecha del modelo a nuestra izquierda. El resto de partes se ilustran sin controles ficticios. El catálogo grande de Anatomía es una hipótesis de ampliación.',
  'I02 I05 C03 A01',
)
function arm(angle = 60, muscle = false, skin = false) {
  const bone = (a, b) =>
    path(`M${a} 150H${b}`, '#ae9679', 22) +
    path(`M${a} 146H${b}`, '#f1dbb9', 17) +
    dot(a, 149, 18, '#efd8b9') +
    dot(b, 149, 16, '#fae5c4')
  return svg(
    `<g transform="translate(0 97)">${path('M75 150H295', '#4e546b', 98)}${bone(73, 281)}<g transform="rotate(-${angle} 300 150)">${path('M302 150H510', '#49566c', 82)}${path('M305 132L515 133M307 163L515 166', '#eed7b8', 14)}${dot(312, 132, 13, '#fff0d9') + dot(311, 165, 14, '#ffe9c9') + dot(513, 132, 14, '#f8dfbf') + dot(513, 166, 12, '#f8dfbf')}${skin ? path('M295 149H512', '#edaf82', 81) : ''}</g>${muscle ? path('M62 145Q144 23 258 115L329 122Q243 133 151 133Z', '#e75850') + path('M88 130Q180 42 264 122Q190 80 88 130', '#ff9d67') + path('M68 161Q210 239 294 175Q202 143 68 161', '#f97967') : ''}${skin ? path('M73 151H300', '#f7bd8e', 99) : ''}${dot(300, 150, 22, '#1d6773', 'stroke="#68e4d3" stroke-width="5"') + dot(300, 150, 7, '#fff')}</g>`,
    '0 -20 580 365',
  )
}
const armView = (layer = 1) =>
  scene(
    labhead('Brazo derecho', 'Anatomía'),
    infoSplit(
      field(
        floating(chips(['Piel', 'Huesos', 'Músculos'], layer), 50, 10) +
          floating(pic(arm(60, layer === 2, layer === 0), 612, 332), 50, 48) +
          floating(go(layer === 1 ? 'Húmero' : 'Bíceps', 'Scan'), 30, layer === 1 ? 52 : 47) +
          floating(r(go('Girar', 'Rotate3d') + sq('Minus') + sq('Plus') + sq('Focus')), 50, 89),
      ),
      tag('Anatomía   ·   Explora') +
        h(layer === 1 ? 'Húmero' : 'Bíceps') +
        p(
          layer === 1
            ? 'El húmero va del hombro al codo. Aquí se queda quieto cuando doblas el codo.'
            : 'El bíceps ayuda a doblar el codo. Cambia la postura y mira su forma.',
        ) +
        r(go('Escuchar', 'Volume2') + sq('Bookmark')) +
        hr +
        go('Ver las partes', 'List') +
        go('Comparar posturas', 'Columns2') +
        box('push', act(layer === 1 ? 'Probar un reto' : 'Volver al reto')),
    ) +
      r(
        c(b('Dobla el codo  ·  60°') + sm('Movimiento ilustrado'), 'tight') +
          slider(50, 'Minus', 'Plus', 480) +
          go('Ver despacio', 'Play') +
          sq('RotateCcw'),
        'between',
      ),
  )
add(
  'I02',
  'Brazo · capas y movimiento',
  () => armView(),
  'Poder mover el codo sin entrar en un reto. El control inferior mueve el antebrazo y los del lienzo cambian el zoom.',
  'Conservar el ángulo al cambiar de capa. No seleccionar piezas ocultas. La pieza elegida abre su ficha. Ver despacio alterna reproducción y pausa. Los límites vienen del modelo nativo.',
  'I03 I04 I06 I07 C03',
)
add(
  'I03',
  'Brazo · volver al reto',
  () => armView(2),
  'Permitir pedir una pista al modelo real sin perder el intento ni la pose.',
  'Al volver transferir la observación al reto. Cambiar de perfil guarda el ángulo en su propietario y limpia selección de capas privadas del perfil anterior.',
  'I06 I04 I07 K01',
)
add(
  'I04',
  'Comparar posturas',
  () =>
    scene(
      labhead('Comparar posturas', 'Brazo'),
      ctr(
        h('¿Qué ha cambiado?') +
          chips(['Piel', 'Huesos', 'Músculos'], 1) +
          grid(
            2,
            [0, 60]
              .map((v, i) =>
                card(pic(arm(v), 455, 271) + h(i ? 'Codo doblado · 60°' : 'Inicio · 0°', 3), 'ac'),
              )
              .join(''),
          ) +
          r(go('Ver despacio', 'Play') + act('Probar el reto')),
        'fill wide',
      ),
    ),
  'Comparar dos estados desde la misma cámara.',
  'La capa cambia en ambas vistas. En movimiento reducido alternar entre las dos poses sin interpolar. No convertir el dibujo en una medición médica.',
  'I02 I06',
)
add(
  'I05',
  'Anatomía · misiones',
  () => missions(1),
  'Comprobar que el mismo patrón admite varias investigaciones anatómicas.',
  'Vista futura. En el piloto de una pieza, mostrar solo El brazo derecho y permitir entrar directamente. Las otras misiones ilustran el catálogo ampliado.',
  'I06 I01 C03',
)
add(
  'I06',
  'Localizar una estructura',
  () =>
    task(
      2,
      '¿Dónde está el codo?',
      'Toca el dibujo o elige el nombre de la zona.',
      pic(arm(), 503, 271) + r(option('Hombro') + option('Codo', true) + option('Muñeca'), 'jc'),
      'Comprobar',
      'Anatomía',
      3,
      foot('Comprobar', go('Pista', 'Lightbulb'), go('Explorar', 'Move3d')),
    ),
  'Seleccionar una zona amplia o un nombre equivalente.',
  'El punto seleccionado y la lista comparten identificador. Al fallar, indicar la articulación que une dos segmentos y ofrecer ver el movimiento. Reto de ejemplo adicional.',
  'I03 I07 I08',
)
add(
  'I07',
  'Selector de partes',
  () =>
    modal(
      armView(),
      'Partes del brazo',
      chips(['Piel', 'Huesos', 'Músculos'], 1) +
        ['Húmero', 'Radio', 'Cúbito']
          .map((x, i) => row(ico(i ? 'Circle' : 'CircleDot'), x, i ? 'Antebrazo' : 'Brazo'))
          .join('') +
        act('Ver en el modelo'),
    ),
  'Identificar un hueso sin tocar una zona pequeña del modelo.',
  'Cada capa ofrece solo sus piezas visibles. Al cambiar, restaurar la última pieza visible de esa capa o dejar el modelo sin selección.',
  'I02 I03',
)
add(
  'I08',
  'Reto del brazo · observar',
  () =>
    task(
      3,
      '¿Qué gira al doblar el codo?',
      'Compara las dos posturas.',
      r(pic(arm(0), 437, 228) + pic(arm(), 437, 228)) +
        r(option('Solo el radio') + option('Solo el cúbito') + option('Los dos', true)),
      'Comprobar',
      'Anatomía',
      3,
      foot('Comprobar', go('Pista', 'Lightbulb'), go('Ver despacio', 'Play')),
    ),
  'Conservar el reto del brazo y su explicación bilingüe.',
  'Si responde uno solo, pedir observar ambos huesos y reproducir más despacio. Al resolver explicar que el húmero permanece fijo en el modelo.',
  'I04 I09 I03',
)
add(
  'I09',
  'Brazo · resultado',
  () =>
    scene(
      labhead('Brazo derecho', 'Mi ruta'),
      ctr(
        status('CircleCheck', 'Reto completado') +
          h('El radio y el cúbito giran juntos') +
          pic(arm(), 500, 280) +
          p('En el modelo, el húmero se queda quieto mientras doblas el codo.') +
          r(go('Comparar otra vez', 'RotateCcw') + act('Guardar hallazgo', 'Bookmark')),
        'fill wide',
      ),
    ),
  'Guardar el par de poses para mostrar el movimiento otra vez.',
  'No duplicar el progreso de la actividad original. Conservar instantáneas de postura, capa y texto localizado.',
  'I04 D07 J01',
)
