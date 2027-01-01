const shortNav = () => r(profile() + tools, 'between')
const bottom = (k = 0) =>
  r(
    ['Inicio', 'Temas', 'Hallazgos']
      .map((a, i) =>
        ctr(ico(['House', 'LayoutGrid', 'Bookmark'][i], 24) + sm(a), 'tight ' + (i === k ? 'mint' : '')),
      )
      .join(''),
    'between',
    'border-top:1px solid #394355;padding:16px 14px 0',
  )
const portraitHead = (idx = 0) =>
  c(
    shortNav() +
      r(
        ['Inicio', 'Temas', 'Mis hallazgos']
          .map((x, i) =>
            box('tab' + (i === idx ? ' on' : ''), ico(['House', 'LayoutGrid', 'Bookmark'][i]) + x),
          )
          .join(''),
        'tabs jc',
      ),
  )
add(
  'L01',
  'Inicio · iPad vertical',
  () =>
    c(
      portraitHead() +
        r(h('Hola, Vega') + go('En curso  ·  4', 'History'), 'between') +
        ctr(
          stars(35) +
            pic('space', 460, 211) +
            tag('Órbita  ·  Paso 2 de 3') +
            h('Los anillos de Saturno') +
            r(act('Continuar') + ghost('Mi ruta', 'Route')),
          'hero',
        ) +
        section('Explora por tu cuenta', ghost('Ver temas', 'ArrowRight')) +
        grid(
          2,
          range(4)
            .map((i) => topic(i))
            .join(''),
        ),
      'wide',
      'padding:30px 38px',
    ),
  'Reordenar la portada en una columna y dos tarjetas por fila a 820 puntos.',
  'La navegación ocupa una segunda línea. La tarjeta destacada sigue siendo la primera acción. Mantener el ID de la fila al girar.',
  'A01 L02 L03',
  820,
  1180,
)
add(
  'L02',
  'Temas · iPad vertical',
  () =>
    c(
      portraitHead(1) +
        h('Temas') +
        r(box('fill', search()) + go('Filtros', 'SlidersHorizontal')) +
        r(chips(['Todos', 'En curso', 'Por empezar', 'Terminados']) + sq('ArrowDownAZ'), 'between') +
        box(
          'fill scroller',
          grid(
            3,
            range(18)
              .map((i) => topic(i, true))
              .join(''),
          ),
        ),
      'wide',
      'padding:30px 38px;height:1180px',
    ),
  'Tres columnas verticales con la misma indicación de estado y el mismo orden.',
  'Si crece la fuente, reducir a dos y después a una columna. La ordenación se contrae a un botón con nombre accesible.',
  'B01 L01 L06',
  820,
  1180,
)
add(
  'L03',
  'Reto · iPad vertical',
  () =>
    c(
      r(back('Mi ruta') + tools, 'between') +
        ctr(r(bar(100) + bar(100) + bar(0), 'max') + sm('Órbita  ·  Paso 2 de 3')) +
        ctr(
          h('Busca desde dónde se ven más finos.') +
            p('Mueve la vista y observa los anillos.') +
            pic(sat(0.25, 0), 684, 382) +
            c(
              slider(50, 'ChevronLeft', 'ChevronRight', 650) +
                r(sm('Desde arriba') + sm('De lado'), 'between'),
              'tight',
            ),
          'fill wide',
        ) +
        foot(),
      'wide',
      'height:100%;padding:38px',
    ),
  'Conservar el experimento en la zona central y los mandos al alcance.',
  'Girar a horizontal mantiene el ángulo y la hipótesis. Volver a medir el riel después de la rotación antes de convertir puntos a valores.',
  'D02 L01 L06',
  820,
  1180,
)
add(
  'L04',
  'Mismo paso · inglés',
  () => rings(0, true),
  'Demostrar el cambio de idioma durante un intento, incluida la lectura en alto.',
  'Conservar el identificador de cada opción, su orden, los valores y la pista al cambiar idioma. Reiniciar solo la locución. La validación lingüística completa se realiza antes del desarrollo final.',
  'D02 K04',
)
add(
  'L05',
  'Texto grande · resultado',
  () =>
    c(
      r(back('Mi ruta') + audioBtn, 'between') +
        ctr(
          status('CircleCheck', 'Reto completado') +
            h('Los anillos de Saturno') +
            r(sq('ChevronLeft') + pic(sat(0, 0), 530, 257) + sq('ChevronRight')) +
            sm('De lado · 2 de 3') +
            h('De lado, los anillos casi no se ven.', 2) +
            p('Puedes mirar otra vez desde arriba o guardar lo que has descubierto.'),
          'fill wide',
        ) +
        act('Guardar hallazgo', 'Bookmark') +
        go('Seguir sin guardar', 'ArrowRight') +
        ghost('Repetir', 'RotateCcw'),
      'wide',
      'padding:38px;height:100%',
    ),
  'Ampliar la indicación y apilar acciones cuando el texto ocupa más espacio.',
  'Convertir el tríptico en una vista con controles accesibles para cada ángulo. Evitar recorte de títulos. Introducir desplazamiento vertical antes de reducir texto.',
  'D06 K07',
  820,
  1180,
)
add(
  'L06',
  'Temas · iPhone',
  () =>
    c(
      shortNav() +
        h('Temas') +
        r(box('fill', search('Buscar')) + sq('SlidersHorizontal'), 'tight') +
        r(chip('En curso', true, 'CirclePlay') + sm('3 temas'), 'between') +
        box('scroller fill', grid(2, [0, 1, 2].map((i) => topic(i, true)).join(''), 'gap:12px')) +
        bottom(1),
      'phone',
      'height:100%;padding:27px 19px',
    ),
  'Conservar tres destinos al pie y acciones de perfil arriba en ancho compacto.',
  'La segunda línea de filtros se convierte en hoja. No usar deslizamiento como única forma de abrir o cerrar un tema.',
  'L02 B03 L07',
  390,
  844,
)
add(
  'L07',
  'Reto · iPhone',
  () =>
    c(
      r(back('Mi ruta') + tools, 'between') +
        r(bar(100) + bar(100) + bar(0), 'max tight') +
        ctr(
          sm('Órbita  ·  Paso 2 de 3') +
            h('Busca desde dónde se ven más finos.') +
            p('Mueve la vista y observa los anillos.') +
            pic(sat(0.25, 0), 356, 203) +
            c(
              slider(53, 'ChevronLeft', 'ChevronRight', 338) +
                r(sm('Desde arriba') + sm('De lado'), 'between'),
              'tight',
            ),
          'fill',
        ) +
        r(go('Pista', 'Lightbulb') + ghost('Reiniciar', 'RotateCcw'), 'between') +
        act('Comprobar', ''),
      'phone',
      'height:100%;padding:28px 20px',
    ),
  'Mantener el botón principal en la base de la vista compacta.',
  'Ocultar la navegación global solo durante la actividad. Permitir desplazamiento si la altura es insuficiente. Seguir ofreciendo flechas.',
  'D02 L06',
  390,
  844,
)
add(
  'L08',
  'Ventana estrecha · ficha',
  () =>
    c(
      r(back('Órbita') + tools, 'between') +
        field(located('space', 50, 43, 452) + floating(r(sq('Minus') + sq('Plus') + sq('Focus')), 50, 86)) +
        card(
          r(h('Saturno', 2) + sq('ChevronDown'), 'between') +
            p('¿Desde dónde se ven más finos sus anillos?') +
            r(go('Escuchar', 'Volume2') + act('Volver al reto'), 'between'),
        ),
      'wide',
      'height:100%;padding:25px',
    ),
  'Transformar el inspector lateral de la sala en ficha inferior a 540 puntos.',
  'Plegar y desplegar con el título. Evitar que la ficha capture gestos del lienzo. Si el teclado ocupa la mitad de la ventana, ofrecer vista completa de la ficha.',
  'F02 F09',
  540,
  900,
)
add(
  'L09',
  'Widget · estación',
  () =>
    ctr(
      tag('Estación espacial') +
        box(
          'scene-bg',
          stars(30) +
            r(
              c(status('Radio', 'Estimación') + h('17:20 UTC', 2) + sm('29 de diciembre'), 'tight') +
                pic('iss', 134, 122),
              '',
              'padding:22px 18px;gap:6px;position:relative',
            ),
          'width:346px;height:170px',
        ) +
        box(
          'scene-bg',
          r(
            c(status('CloudOff', 'Sin datos recientes', 'gold') + h('Abrir la estación', 3), 'tight') +
              pic('iss', 91, 83),
            '',
            'padding:22px 15px;position:relative;gap:7px',
          ),
          'width:346px;height:160px',
        ),
      'wide',
      'height:100%',
    ),
  'Dos variantes de la extensión. Mostrar la hora representada y evitar prometer actualización en directo.',
  'Especificar los márgenes de sistema al implementar la familia de widget. Pulsar abre orbita://iss para el perfil guardado tras cargarlo. La caché del widget es independiente.',
  'G01 G02',
  390,
  844,
)
