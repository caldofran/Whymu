const shape = (line = false) =>
  svg(
    `<ellipse cx="70" cy="33" rx="60" ry="${line ? 1 : 24}" stroke="#ffce8b" stroke-width="6" fill="none"/>`,
    '0 0 140 66',
  )
const pred = (last = false) =>
  task(
    last ? 3 : 1,
    last ? '¿Y si miras desde abajo?' : '¿Cómo se verán los anillos de lado?',
    'Elige lo que crees. Después podrás comprobarlo.',
    pic(sat(last ? 0 : 0.36, 0), 494, 230) +
      r(
        option('Un óvalo', last, pic(shape(), 180, 58)) +
          option('Una línea', !last, pic(shape(true), 180, 58)) +
          option('No lo sé', false, ctr(ico('CircleHelp', 42), 'dim', 'width:180px;height:58px')),
      ),
    'Probar mi idea',
  )
add(
  'D01',
  'Predecir',
  () => pred(),
  'Recoger una hipótesis antes de mover el modelo. Una opción seleccionada usa radio.',
  'Activar la tarjeta entera. «No lo sé» es una predicción válida. Sin selección, invitar a elegir o pasar a explorar. Evitar el símbolo de acierto hasta la comprobación.',
  'D02 C02 D10',
)
function rings(hint = 0, lang = false) {
  let mid = hint === 2,
    detail = hint === 1,
    sub = lang
      ? 'Move the view. Watch the space inside the rings.'
      : mid
        ? 'Mira el planeta de lado. ¿Qué forma tienen ahora?'
        : detail
          ? 'Fíjate en el hueco. ¿Puedes hacerlo más pequeño?'
          : 'Mueve la vista y observa los anillos.'
  return task(
    2,
    lang ? 'Find the view with the thinnest rings.' : 'Busca desde dónde se ven más finos.',
    sub,
    box(
      'diagram',
      pic(sat(mid ? 0 : detail ? 0.16 : 0.33, 0), 620, 310) +
        (detail
          ? box(
              'floating',
              '',
              'left:61%;top:43%;width:7%;height:14%;border-radius:50%;border:4px solid #68e4d3;box-shadow:0 0 0 8px #68e4d329',
            )
          : ''),
    ) +
      c(
        slider(mid ? 100 : detail ? 73 : 31, 'ChevronLeft', 'ChevronRight', 690) +
          r(sm(lang ? 'From above' : 'Desde arriba') + sm(lang ? 'From the side' : 'De lado'), 'between'),
        'tight',
      ),
    'Comprobar',
    'Órbita',
    3,
    foot(
      lang ? 'Check' : 'Comprobar',
      detail ? go('Ocultar pista', 'Lightbulb', 'soft') : go(lang ? 'Hint' : 'Pista', 'Lightbulb'),
      ghost(lang ? 'Reset' : 'Reiniciar', 'RotateCcw'),
    ),
  )
    .replace(lang ? 'Mi ruta' : '`', lang ? 'My path' : '')
    .replace(lang ? 'Órbita  ·  Paso 2 de 3' : '`', lang ? 'Orbit  ·  Step 2 of 3' : '')
    .replace(lang ? '>EN<' : '`', lang ? '>ES<' : '')
}
add(
  'D02',
  'Manipular',
  () => rings(),
  'Hacer visible la relación entre el punto de vista y el hueco del anillo.',
  'Arrastrar el planeta o el control. Flechas y acciones accesibles mueven un paso y se detienen en los extremos. Permitir comprobar pronto para poder enseñar la pista.',
  'D03 D04 D10 L04 C02',
)
add(
  'D03',
  'Pista · volver a probar',
  () => rings(1),
  'Una indicación visual se ancla al hueco. El control sigue disponible.',
  'Si comprueba antes de llegar al lateral, conservar su vista. Resaltar sin depender del color, leer la indicación y ofrecer ocultarla. Sin pérdida de progreso.',
  'D04 D02',
)
add(
  'D04',
  'Evidencia · vista de lado',
  () => rings(2),
  'Reconocer cuándo ha llegado al extremo y dedicarle tiempo a observar.',
  'Ajuste magnético solo en el extremo. Mantener el dibujo estable mientras compara. Comprobar confirma la observación y pregunta por otro ángulo.',
  'D05 D02',
)
add(
  'D05',
  'Transferir la idea',
  () => pred(true),
  'Probar la explicación en una vista distinta.',
  'Mostrar la predicción aunque cambie respecto a la primera. Animar del lateral a la vista inferior o hacer un corte directo si se reduce el movimiento.',
  'D05b D04',
)
add(
  'D05b',
  'Comprobar desde abajo',
  () =>
    task(
      3,
      'Mira desde abajo',
      'El óvalo vuelve a aparecer. Solo ha cambiado tu punto de vista.',
      pic(sat(-0.34, 0), 584, 292) +
        c(
          slider(100, 'ChevronLeft', 'ChevronRight', 690) + r(sm('De lado') + sm('Desde abajo'), 'between'),
          'tight',
        ),
      'Ver el resultado',
    ),
  'Verificar la segunda predicción con un segundo tramo de control.',
  'Empezar de lado. Al alcanzar la vista inferior ofrecer la comparación. Redactar la respuesta según la elección, incluida la duda. Solo entonces resolver el reto.',
  'D06 D05',
)
const triptych = () =>
  grid(
    3,
    ['Desde arriba', 'De lado', 'Desde abajo']
      .map((t, i) => ctr(pic(sat([0.34, 0, -0.34][i], 0), 325, 180) + dim(t)))
      .join(''),
    'width:100%',
  )
function report(saved = false) {
  return scene(
    toolbar(back('Mi ruta'), '', tools),
    ctr(
      status('CircleCheck', saved ? 'Guardado para Vega' : 'Reto completado') +
        h('Los anillos de Saturno') +
        triptych() +
        h('De lado, los anillos casi no se ven.', 2) +
        p(
          saved
            ? 'Ya puedes enseñarlo desde Mis hallazgos.'
            : 'Pensabas que verías una línea. Así se ven cuando miras de lado.',
        ),
      'fill wide',
    ) +
      box(
        'controls',
        ghost('Repetir', 'RotateCcw') +
          act(saved ? 'Reto 2 · Comparar fotos' : 'Guardar hallazgo', saved ? 'ArrowRight' : 'Bookmark') +
          ghost(saved ? 'Mis hallazgos' : 'Seguir sin guardar', saved ? 'Bookmark' : 'ArrowRight'),
      ),
  )
}
add(
  'D06',
  'Resolver y decidir',
  () => report(),
  'Marcar el reto como resuelto. Guardar la evidencia es una decisión distinta.',
  'Explicar según la predicción. Si fue «No lo sé», mostrar solo la observación. Seguir sin guardar deja el resultado recuperable. Repetir no borra la versión guardada.',
  'D07 D08 D09 C04',
)
add(
  'D07',
  'Guardar · nota opcional',
  () =>
    modal(
      report(),
      'Guardar hallazgo',
      r(pic('space', 145, 90) + c(b('Los anillos de Saturno') + sm('Vega  ·  Órbita'), 'tight')) +
        h('Mi nota  ·  Opcional', 3) +
        card('¡Parece que desaparecen!' + box('end small', '25 / 140'), 'dark', 'min-height:110px') +
        r(go('Cancelar') + act('Guardar', 'Bookmark'), 'between'),
      625,
    ),
  'Guardar una instantánea del resultado y, si quiere, una frase del niño.',
  'Mantener el botón visible sobre el teclado. Si ya hay nota, cargarla y ofrecer conservarla. No pedir nombre real. Confirmar solo después de escribir en local.',
  'D08 D11 D06',
)
add(
  'D08',
  'Guardado confirmado',
  () => report(true),
  'Mostrar a quién pertenece el hallazgo y qué se puede hacer a continuación.',
  'No sumar dos veces. El siguiente botón anuncia el segundo reto antes de cambiar de tarea. Mis hallazgos abre la ficha recién guardada.',
  'D09 J02 C04 D01',
)
const photos = () =>
  grid(
    2,
    ['Diciembre de 1994', 'Mayo de 1995']
      .map((s, i) =>
        option(
          s,
          i === 1,
          box(
            '',
            '',
            'background:#000 url(' +
              photo +
              ') center ' +
              (i ? '-237px' : '0px') +
              ' / 440px auto;width:440px;height:233px;border-radius:20px',
          ),
        ),
      )
      .join(''),
  )
add(
  'D09',
  'Observar · Hubble',
  () =>
    task(
      1,
      '¿En qué foto se ven más finos?',
      'El ojo del Hubble  ·  Reto 2 de 5',
      photos() + sm('Fotografías del Hubble  ·  NASA / JPL / STScI  ·  PIA01275'),
      'Comprobar',
      'Órbita',
      2,
    ),
  'Trasladar la predicción del dibujo a dos fotografías documentadas.',
  'Describir forma y fecha con VoiceOver. Tocar para elegir, ampliar con botón en la comparación posterior. La explicación separa modelo y fotografía.',
  'D12 C04',
)
add(
  'D10',
  'Pausa y acceso al modelo',
  () =>
    modal(
      rings(),
      'Reto en pausa',
      p('Volverás a este mismo punto.') +
        row(ico('Orbit'), 'Explorar Saturno', 'Vuelve al reto desde el modelo.') +
        row(ico('Compass'), 'Cambiar la guía', 'Explora') +
        row(ico('Users'), 'Cambiar de perfil', 'Vega') +
        r(go('Ir a Inicio', 'House') + act('Continuar'), 'between'),
    ),
  'Dejar el reto o cambiar un ajuste sin perder el contexto.',
  'Persistir ángulo, respuesta, pista, paso y origen en el perfil activo antes de abandonarlo. Al volver desde exploración, recuperar la instantánea del intento.',
  'F02 C03 K01 A01 D02',
)
add(
  'D11',
  'Error al guardar',
  () =>
    modal(
      report(),
      'Tu nota sigue aquí',
      guide('No he podido guardar el hallazgo en este iPad.') +
        card('¡Parece que desaparecen!', 'dark') +
        r(go('Editar nota') + act('Reintentar', 'RefreshCw'), 'between'),
    ),
  'Proteger el borrador y evitar una confirmación falsa.',
  'Mantener en memoria la nota con su dueño. No cambiar de perfil silenciosamente. Si se cierra, advertir que podría perderse el borrador. El reto resuelto es independiente.',
  'D07 D08 K05',
)
add(
  'D12',
  'Explicar con una foto',
  () =>
    task(
      2,
      'Compara los dos bordes',
      'En mayo, los anillos se ven casi de lado.',
      photos() + status('CircleCheck', 'Has encontrado la vista más fina.'),
      'Ver mi ruta',
      'Órbita',
      2,
      foot('Guardar hallazgo', go('Ampliar', 'ZoomIn'), ghost('Sin guardar', 'ArrowRight')),
    ),
  'Cerrar el segundo reto con su explicación.',
  'Ampliar abre la foto seleccionada, con fecha, crédito, descripción y cerrar. Volver a la ruta confirma la segunda resolución y deja disponible la repetición.',
  'D07 C02 J01 D09',
)
const planets = (retry = false) =>
  grid(
    3,
    [
      ['venus', 'Venus'],
      ['earth', 'Tierra'],
      ['mars', 'Marte'],
    ]
      .map(([a, t], i) => option(t, retry && i === 1, pic(a, 210, 156)))
      .join(''),
  )
add(
  'E01',
  'Pregunta con imágenes',
  () =>
    task(
      1,
      '¿Dónde dura el año unos 225 días terrestres?',
      'Compara la duración de una vuelta al Sol.',
      planets(),
      'Comprobar',
      'Gran viaje',
      14,
      foot('Comprobar', go('Pista', 'Lightbulb'), go('Ver fichas', 'Orbit')),
    ),
  'Reutilizar las preguntas de tres opciones del catálogo existente.',
  'Las opciones mantienen su orden durante el intento. Ver fichas abre las escenas y ofrece volver a la pregunta. La primera respuesta correcta suma una estrella por pregunta única.',
  'E02 E03 F03',
)
add(
  'E02',
  'Respuesta para revisar',
  () =>
    task(
      1,
      'Busca un año más corto',
      'La Tierra tarda más de 225 días en dar una vuelta.',
      planets(true) + guide('Compara las fichas de Venus y Marte.'),
      'Probar otra vez',
      'Gran viaje',
      14,
      foot('Probar otra vez', go('Ver fichas', 'Orbit'), ghost('Mi ruta', 'Route')),
    ),
  'Redirigir a una evidencia sin castigar.',
  'Anunciar la opción anterior y su explicación. Al reintentar queda visible y marcada como probada. Conservarla incluso tras cambiar idioma.',
  'E01 E03 F03',
)
add(
  'E03',
  'Acierto y explicación',
  () =>
    task(
      1,
      '¡Es Venus!',
      'Una vuelta al Sol dura unos 225 días terrestres.',
      pic('venus', 360, 254) + status('Star', 'Una estrella por esta pregunta', 'gold'),
      'Siguiente pregunta',
      'Gran viaje',
      14,
      foot('Siguiente pregunta', go('Ver Venus', 'Orbit'), ghost('Mi ruta', 'Route')),
    ),
  'Enseñar el motivo y ofrecer inspeccionar el objeto antes de seguir.',
  'Revisar la explicación completa el paso de la aventura. En repetición, sustituir el premio por «Ya tenías esta estrella».',
  'E01 F03 C05',
)
add(
  'E04',
  'Ordenar por tamaño',
  () =>
    task(
      1,
      'Ordena del más pequeño al más grande',
      'Mueve las filas o toca las flechas.',
      card(
        [
          ['mars', 'Marte'],
          ['jupiter', 'Júpiter'],
          ['earth', 'Tierra'],
          ['neptune', 'Neptuno'],
        ]
          .map(([a, t], i) =>
            row(
              ico('GripVertical') + pic(a, 80, 61),
              t,
              '',
              r(
                go('', 'ArrowUp', 'sq ' + (i ? '' : 'muted')) +
                  go('', 'ArrowDown', 'sq ' + (i === 3 ? 'muted' : '')),
              ),
            ),
          )
          .join(''),
        'tight',
        'width:750px;padding:8px 26px',
      ),
      'Comprobar',
      'Retos de campo',
      2,
    ),
  'Ordenar sin exigir arrastre preciso. Los dibujos son pistas de identidad, no de escala.',
  'Anunciar «Júpiter, posición 2 de 4». Desactivar límites con semántica. Mover el foco junto con la fila. Reiniciar recupera el orden inicial.',
  'E02 E03 F01',
)
add(
  'E05',
  'Clasificar por grupos',
  () =>
    task(
      2,
      '¿Dónde colocarías la hoja?',
      'Toca un grupo o lleva la hoja hasta allí.',
      r(pic('plants', 158, 115) + h('Hoja', 2), 'jc') +
        grid(
          2,
          [
            ['De una planta', 'Semilla · Raíz'],
            ['De un animal', 'Pluma · Concha'],
          ]
            .map(([a, t], i) =>
              card(
                ico('PlusCircle', 40) + h(a, 2) + p(t),
                'ac jc ' + (!i ? 'selected' : ''),
                'height:178px;width:365px',
              ),
            )
            .join(''),
        ) +
        ghost('Deshacer último cambio', 'Undo2'),
      'Comprobar',
      'Plantas',
      4,
    ),
  'Permitir clasificar cada muestra sin arrastrarla ni depender del color.',
  'Primero elegir la muestra, luego tocar un destino. Anunciar cada movimiento. Deshacer revierte solo la última operación. La comprobación identifica el grupo que requiere revisión.',
  'E04 E02 E03',
)
const spectrum = () =>
  r(
    box(
      'g',
      '',
      'height:13px;width:580px;border-radius:10px;background:linear-gradient(90deg,#ff7c84,#ffde77,#77e9aa,#7cc5ff,#ba94f4)',
    ),
  )
add(
  'E06',
  'Problema · medir y calcular',
  () =>
    task(
      2,
      '¿Cuántas gotas faltan para llegar a 12?',
      'Ya hay 7 gotas en el recipiente.',
      r(
        card(
          grid(
            6,
            range(12)
              .map((i) => box(i < 7 ? 'blue' : 'dim', ico(i < 7 ? 'Droplet' : 'CircleDashed', 44)))
              .join(''),
          ) + h('7 de 12 gotas', 3),
          'ac wide',
          'padding:36px',
        ) +
          ctr(
            r(sq('Minus') + h('?') + sq('Plus'), 'wide') +
              sm('Gotas que faltan') +
              go('Usar teclado', 'Keyboard'),
            'wide',
          ),
        '',
        'gap:80px',
      ) + p('7 + ?  →  ¿12?'),
      'Comprobar',
      'Matemáticas',
      4,
    ),
  'Resolver con una representación contable y una respuesta numérica.',
  'Permitir botones, teclado y campo editable. Validar rango y unidad antes de corregir. En otros problemas admitir coma y punto según idioma y tolerancia definida por el autor.',
  'E06b E07 E02 E03',
)
add(
  'E06b',
  'Número introducido',
  () =>
    pages
      .find((q) => q.id === 'E06')
      .render()
      .replace('>?</h1>', '>5</h1>')
      .replace('7 + ?', '7 + 5'),
  'Reflejar el valor escrito sin indicar aún si es correcto.',
  'Antes de confirmar, actualizar solo el término que controla el niño. Tras comprobar, explicar con las gotas que faltaban.',
  'E06 E02 E03',
)
const chart = () =>
  grid(
    4,
    [2, 4, 3, 7]
      .map((v, i) =>
        c(
          sm(v + ' cm') +
            box(
              '',
              '',
              `height:${v * 30}px;width:84px;border-radius:12px 12px 0 0;background:${i === 3 ? '#68e4d3' : '#819fdb'}`,
            ) +
            b('Maceta ' + (i + 1)),
          'ac tight',
          'justify-content:end',
        ),
      )
      .join(''),
    'width:810px;gap:40px',
  )
add(
  'E07',
  'Leer una gráfica',
  () =>
    task(
      2,
      '¿Cuál ha crecido más esta semana?',
      'Elige una barra. Cada altura muestra cuánto creció una planta.',
      chart() + r(go('Ver tabla', 'Table2') + badge('Maceta 4 · 7 cm', 'CircleDot')),
      'Comprobar',
      'Plantas',
      4,
    ),
  'Comparar datos con una escala común y una alternativa textual.',
  'Datos didácticos ficticios. El área de la categoría completa es seleccionable. La tabla muestra los mismos cuatro pares con unidad y conserva la selección.',
  'E10 E02 E03',
)
const rock = () =>
  pic(
    svg(
      path('M8 62 L23 24 68 11 102 37 111 70 78 86 31 84Z', '#8d8193') +
        path('M8 62L42 49 68 11 23 24Z', '#d4c8c0') +
        path('M42 49L111 70 78 86 31 84Z', '#554e69') +
        path('M42 49L68 11 102 37Z', '#bcb0ad'),
      '0 0 120 96',
    ),
    80,
    67,
  )
add(
  'E08',
  '¿Y si…? · predicción',
  () =>
    task(
      1,
      '¿Y si llevaras esta roca a la Luna?',
      '¿Qué pasaría con su peso?',
      r(pic('earth', 243, 177) + rock() + ico('ArrowRight', 40) + pic('moon', 195, 150), 'wide') +
        grid(3, ['Pesaría menos', 'Pesaría igual', 'Pesaría más'].map((t, i) => option(t, i === 0)).join('')),
      'Probar en la Luna',
      '¿Y si…?',
      2,
    ),
  'Conectar dos temas con una sola variable.',
  'Mantener roca, masa y postura. Solo cambia el lugar. La predicción guía la explicación y no se evalúa como un fallo.',
  'E09 J01',
)
add(
  'E09',
  '¿Y si…? · dos condiciones',
  () =>
    task(
      2,
      'La misma roca pesa menos en la Luna',
      'La masa no cambia. Las barras comparan el peso.',
      card(
        [
          ['earth', 'Tierra', 100],
          ['moon', 'Luna', 16.5],
        ]
          .map(([a, t, v]) =>
            r(
              pic(a, 136, 106) +
                rock() +
                c(h(t, 3) + bar(v), 'fill') +
                box('center', b(v === 100 ? '1' : '≈ 1/6'), 'width:80px'),
              'wide',
            ),
          )
          .join(''),
        'wide',
        'width:768px;padding:22px 40px',
      ) + sm('Modelo de gravedad  ·  No mide la fuerza del brazo.'),
      'Guardar hallazgo',
      '¿Y si…?',
      2,
      foot('Guardar hallazgo', go('Volver a la Tierra', 'RotateCcw'), ghost('Hallazgos', 'Bookmark')),
    ),
  'Comparar valores relativos sin atribuirlos al esfuerzo muscular.',
  'El restablecimiento limpia predicción y pista, sin tocar el hallazgo previo. Accesibilidad verbaliza «aproximadamente una sexta parte».',
  'E08 D07 J01',
)
add(
  'E10',
  'Datos en tabla',
  () =>
    modal(
      pages.find((x) => x.id === 'E07').render(),
      'Crecimiento semanal',
      [2, 4, 3, 7]
        .map((v, i) => row(ico(i === 3 ? 'CircleDot' : 'Circle'), 'Maceta ' + (i + 1), '', b(v + ' cm')))
        .join('') + act('Volver a la gráfica'),
    ),
  'Ofrecer una representación equivalente de la gráfica.',
  'Navegar por filas y seleccionar una categoría. Los dos modos comparten valor, unidades y respuesta.',
  'E07',
)

add(
  'E11',
  'Reconocer una superficie',
  () =>
    task(
      1,
      '¿A qué objeto pertenece este detalle?',
      'Fíjate en las bandas. Puedes mirar las fichas antes de elegir.',
      box('card', '', 'width:456px;height:181px;overflow:hidden;background:#d7ad81').replace(
        '</div>',
        pic('jupiter', 652, 652, 'floating') + '</div>',
      ) + r(option('Júpiter', true) + option('La Luna') + option('Marte')),
      'Comprobar',
      'Retos de campo',
      2,
      foot('Comprobar', go('Pista', 'Lightbulb'), go('Ver fichas', 'Orbit')),
    ),
  'Identificar un detalle del objeto sin mostrar una etiqueta que resuelva la tarea.',
  'Imagen de diseño, reemplazar por la textura autorizada del modelo. La descripción accesible caracteriza el patrón. Al acertar mostrar el encuadre sobre el globo completo.',
  'C07 F04 E02',
)
add(
  'E12',
  'Laboratorio · luz y color',
  () =>
    scene(
      toolbar(back('Inicio'), h('Luz y color', 2), tools),
      r(
        box(
          'scene-bg fill',
          floating(pic('light', 625, 425), 50, 50) +
            floating(r(go('Luz blanca', 'Sun', 'soft') + go('Un color', 'Palette')), 50, 90),
        ) +
          card(
            tag('Modelo ilustrado') +
              h('Un prisma', 2) +
              p('Gira el prisma. ¿Dónde aparecen los colores?') +
              hr +
              h('Observa', 3) +
              p('Sigue el camino de la luz desde que entra hasta que sale.') +
              go('Escuchar', 'Volume2') +
              box('push', act('Probar el reto')),
            '',
            'width:342px',
          ),
        'fill',
        'align-items:stretch',
      ) +
        r(
          go('Reiniciar', 'RotateCcw') +
            slider(42, 'ChevronLeft', 'ChevronRight', 525) +
            go('Misiones', 'Route'),
          'between',
        ),
    ),
  'Aplicar el mismo espacio de laboratorio a una escena sin planetas.',
  'Modelo propuesto. Al implementar, calcular la ruta del rayo según ángulo y material y revisar físicamente el dibujo. No publicar una trayectoria inventada.',
  'E13 A01 C03',
)
add(
  'E13',
  'Investigación · capturar evidencia',
  () =>
    scene(
      tasktop(2, 3, 'Luz y color'),
      ctr(
        h('Guarda dos vistas para comparar') + p('Mueve el prisma y captura una vista diferente.'),
        'instruction',
      ) +
        r(
          ctr(pic('light', 458, 281, 'rotated') + slider(65, 'ChevronLeft', 'ChevronRight', 470), 'fill') +
            c(
              card(
                r(pic('light', 150, 100) + c(b('Vista A') + sm('Posición inicial'), 'tight') + sq('Trash2')),
              ) +
                card(
                  r(ico('Scan', 42) + c(b('Vista B') + sm('Aún sin capturar'), 'tight')),
                  'jc',
                  'height:140px;border-style:dashed',
                ),
              '',
              'width:429px',
            ),
          'fill wide',
        ) +
        foot('Capturar vista B', go('Pista', 'Lightbulb'), ghost('Reiniciar', 'RotateCcw')),
    ),
  'Justificar una idea con dos estados del modelo y no solo con una respuesta.',
  'Almacenar parámetros reproducibles, sin usar la cámara. Impedir duplicar una pose y explicar qué falta. Tras la captura, comparar las dos imágenes y elegir una explicación.',
  'E12 E14',
)
add(
  'E14',
  'Explicar a partir de pruebas',
  () =>
    task(
      3,
      '¿Qué cambió en tu prueba?',
      'Elige la variable que moviste.',
      r(
        card(pic('light', 236, 138) + sm('A · Al empezar'), 'ac') +
          card(pic('light', 236, 138, 'rotated') + sm('B · Después'), 'ac'),
      ) + r(option('El giro', true) + option('El material') + option('El tipo de luz')),
      'Comprobar',
      'Luz y color',
      3,
    ),
  'Relacionar la respuesta con las dos capturas personales.',
  'El texto sale del cambio en la simulación. Un giro exige recalcular los rayos. Los dibujos son marcadores de composición. Usar ilustración científicamente revisada en producto.',
  'E13 D07',
)
