const savedThings = [
  ['space', 'Los anillos de Saturno', 'Órbita'],
  ['body', 'El codo en movimiento', 'Anatomía'],
  ['moon', 'Una roca en la Luna', '¿Y si…?'],
  ['light', 'Los colores de la luz', 'Luz y color'],
  ['ocean', 'Al fondo del océano', 'Océanos'],
  ['iss', 'Un viaje con la estación', 'Órbita'],
]
const collection = () =>
  homebody(
    r(h('Mis hallazgos') + go('Progreso y medallas', 'Award'), 'between') +
      r(
        chips(['Guardados · 6', 'Objetos · 8', 'Medallas · 1']) + go('Todos los temas', 'SlidersHorizontal'),
        'between',
      ) +
      grid(
        3,
        savedThings
          .map(([a, t, s]) =>
            card(pic(a, 250, 124) + h(t, 3) + sm(s), 'ac center tight', 'height:224px;padding:14px'),
          )
          .join(''),
      ),
    2,
  )
add(
  'J01',
  'Colección personal',
  collection,
  'Reunir los hallazgos guardados del perfil actual. Los objetos visitados y medallas tienen sus propias listas.',
  'Ordenar por guardado reciente. Filtrar por tema. No mezclar notas entre perfiles. Con muchos elementos cargar por tramos y restaurar el elemento de origen.',
  'J02 J04 J05 J06 E08 I09',
)
const finding = () =>
  scene(
    toolbar(back('Mis hallazgos'), '', r(profile() + sq('Ellipsis'))),
    ctr(
      tag('Órbita   ·   Saturno') +
        h('Los anillos de Saturno') +
        triptych() +
        h('De lado, los anillos casi no se ven.', 2) +
        r(
          av() + c(sm('Mi nota') + b('¡Parece que desaparecen!'), 'tight fill') + sq('Pencil'),
          'card',
          'width:600px;text-align:left;padding:14px 22px',
        ),
      'fill wide',
    ) +
      box(
        'controls',
        ghost('Repetir', 'RotateCcw') + act('Enseñar el cambio', 'Play') + ghost('Mi ruta', 'Route'),
      ),
  )
add(
  'J02',
  'Hallazgo · abrir y editar',
  finding,
  'Recuperar la evidencia sin obligar a repetir el ejercicio. La nota se puede editar.',
  'Enseñar reproduce la instantánea a pantalla completa en el dispositivo. Editar conserva la versión previa hasta confirmar. Desde Más, quitar de guardados requiere confirmación.',
  'J07 D07 J08 C04 D01',
)
add(
  'J03',
  'Colección vacía',
  () =>
    homebody(
      h('Mis hallazgos') +
        chips(['Guardados · 0', 'Objetos · 0', 'Medallas · 0']) +
        ctr(
          pic('bird', 201, 143) +
            h('Aquí guardarás lo que descubras', 2) +
            p('Al final de un reto, toca Guardar hallazgo para volver a verlo.') +
            act('Elegir un tema'),
          'fill wide',
        ),
      2,
    ),
  'Explicar cómo llega el contenido sin mostrar premios ficticios.',
  'Si hay resoluciones sin guardado, ofrecer «Revisar resultados» en lugar de exigir otra misión. El vacío filtrado ofrece borrar filtros.',
  'B01 C04 D06',
)
const level = () => box('level', box('', sm('Nivel') + h('5')))
add(
  'J04',
  'Nivel y medallas',
  () =>
    scene(
      labhead('Mi progreso', 'Mis hallazgos'),
      r(
        level() +
          c(
            h('Dos pasos para el nivel 6', 2) +
              p('Has descubierto 8 objetos y ganado 15 estrellas.') +
              bar(60),
            'fill',
          ) +
          go('Cómo funciona', 'Info'),
        'card wide',
        'padding:25px 38px',
      ) +
        section('Mis medallas', sm('1 conseguida')) +
        grid(
          3,
          [
            ['Gran viaje', '14 de 14 preguntas'],
            ['Retos de campo', '1 de 6 retos'],
            ['Lunas misteriosas', '0 de 6 preguntas'],
          ]
            .map(([t, s], i) =>
              card(
                pic('medal', 142, 135, i ? 'muted' : '') +
                  h(t, 3) +
                  sm(s) +
                  go(i ? 'Ver misión' : 'Ver medalla', i ? 'Route' : 'Award'),
                'ac',
              ),
            )
            .join(''),
        ),
    ),
  'Hacer visible el nivel heredado sin bloquear ningún tema.',
  'Cada cinco objetos y estrellas únicos sumados se sube de nivel. 8 + 15 = 23 → nivel 5, tres de cinco pasos. Las notas no suman. Medallas y profundidad son independientes.',
  'J06 C01 C03 K01',
)
add(
  'J05',
  'Objetos descubiertos',
  () =>
    homebody(
      h('Mis hallazgos') +
        chips(['Guardados · 6', 'Objetos · 8', 'Medallas · 1'], 1) +
        grid(
          4,
          [
            ['earth', 'Tierra'],
            ['moon', 'Luna'],
            ['space', 'Saturno'],
            ['jupiter', 'Júpiter'],
            ['mars', 'Marte'],
            ['venus', 'Venus'],
            ['neptune', 'Neptuno'],
            ['iss', 'Estación espacial'],
          ]
            .map(([a, t]) => card(pic(a, 196, 121) + h(t, 3), 'ac'))
            .join(''),
        ),
      2,
    ),
  'Conservar el pasaporte existente tras pasar a Laboratorio.',
  'La visita registra el objeto según la regla heredada. Su ficha deja volver a la lista sin aumentar el nivel dos veces.',
  'F02 F03 G01 J01',
)
add(
  'J06',
  'Medalla de aventura',
  () =>
    modal(
      collection(),
      'Gran viaje',
      ctr(
        pic('medal', 200, 166) +
          h('14 de 14 preguntas', 2) +
          p('Has revisado todas las respuestas del Gran viaje.') +
          sm('Repetir no borra tu medalla ni tus estrellas.') +
          act('Volver a jugar', 'RotateCcw'),
      ),
    ),
  'Reconocer la revisión completa de una aventura.',
  'Acreditar una sola medalla por ID de aventura. La repetición reinicia el recorrido, no el historial. Mostrar en la misma ubicación las medallas de rutas archivadas.',
  'E01 J04',
)
add(
  'J07',
  'Enseñar en el iPad',
  () =>
    scene(
      toolbar(back('Hallazgo'), tag('Los anillos de Saturno'), audioBtn),
      ctr(
        pic(sat(0.12, 0), 744, 370) +
          h('Mira cómo cambia el hueco', 2) +
          r(
            go('Desde arriba', 'SkipBack') + go('Pausar', 'Pause', 'soft') + go('Desde abajo', 'SkipForward'),
          ),
        'fill wide',
      ),
    ),
  'Facilitar que un niño muestre el cambio a otra persona en el mismo iPad.',
  'No mostrar la nota ni el nombre. Sin red, cámara ni envío. Con movimiento reducido usar tres vistas estáticas y avance manual.',
  'J02',
)
add(
  'J08',
  'Quitar de guardados',
  () =>
    modal(
      finding(),
      '¿Quitar este hallazgo?',
      p('Se borrará tu nota. El reto seguirá completado y conservarás las estrellas.') +
        r(go('Cancelar', 'ArrowLeft', 'soft') + go('Quitar hallazgo', 'Trash2', 'coral'), 'between'),
    ),
  'Hacer reversible la decisión de entrar en este diálogo.',
  'Cancelar es la acción segura y recibe el foco. Tras confirmar ofrecer Deshacer hasta abandonar la colección. Solo afecta a este hallazgo del perfil activo.',
  'J02 J01',
)
function profiles() {
  return modal(
    home(),
    '¿Quién investiga?',
    grid(
      3,
      [
        ['Vega', '#68e4d3', 5],
        ['Leo', '#ffbb81', 2],
        ['Luna', '#bba6fe', 1],
      ]
        .map(([n, col, v], i) =>
          card(av(n, col, true) + h(n, 3) + sm('Nivel ' + v), 'ac ' + (i === 0 ? 'selected' : '')),
        )
        .join(''),
    ) +
      r(go('Nuevo perfil', 'Plus') + go('Editar', 'Pencil') + go('Ajustes', 'Settings2'), 'between') +
      sm('Los perfiles de este iPad tienen su propio progreso.'),
    686,
  )
}
add(
  'K01',
  'Cambiar de perfil',
  profiles,
  'Alternar entre hermanos sin exponer los intentos del anterior.',
  'Guardar el intento en su propietario antes del cambio. Seleccionar por UUID. Al volver, rehidratar el último tema de ese perfil. El acceso Ajustes es común.',
  'K02 K03 K04 A01 J03',
)
function editProfile(edit = false) {
  return modal(
    home(),
    edit ? 'Editar perfil' : 'Nuevo perfil',
    r(
      av(edit ? 'Vega' : 'Sol', edit ? '' : '#fecd8e', true) +
        c(sm('Apodo') + box('inset', edit ? 'Vega' : 'Sol'), 'fill tight'),
    ) +
      sm('Usa un apodo. Tu nombre completo no hace falta.') +
      h('Elige tu color', 3) +
      r(
        ['#68e4d3', '#ffbd88', '#b4adff', '#ff9caf', '#f7da66', '#86c3ff']
          .map((col, i) =>
            box('mark', i === (edit ? 0 : 1) ? ico('Check') : '', 'background:' + col + ';color:#142536'),
          )
          .join(''),
        'between',
      ) +
      r(go('Cancelar') + act(edit ? 'Guardar cambios' : 'Crear perfil'), 'between'),
  )
}
add(
  'K02',
  'Editar perfil',
  () => editProfile(true),
  'Cambiar apodo y distintivo visual sin alterar el progreso.',
  'Conservar el avatar anterior si no se edita. Proponer distintivos con inicial o avatar. Si coinciden nombre y color de otro perfil, sugerir otro para distinguirlos.',
  'K01 K04 A01',
)
add(
  'K03',
  'Crear un perfil local',
  () => editProfile(),
  'Elegir un apodo y color. Sin registro ni edad obligatoria.',
  'Recortar espacios, aceptar tildes y grafemas. Sugerir apodo si está vacío. Generar ID solo una vez, activar el nuevo perfil tras guardar y mostrar primera visita.',
  'A02 J03 K01',
)
const settings = () =>
  scene(
    labhead('Ajustes', 'Inicio'),
    grid(
      2,
      card(
        h('En este iPad', 2) +
          row(ico('Languages'), 'Idioma', 'Español  ·  English') +
          row(ico('Volume2'), 'Sonidos', 'Efectos de la app', toggle(true)) +
          row(ico('Vibrate'), 'Vibración', 'En dispositivos compatibles', toggle(false)) +
          row(ico('Accessibility'), 'Lectura y movimiento') +
          row(ico('Users'), 'Perfiles y sincronización'),
        'tight',
      ) +
        card(
          h('Tu experiencia', 2) +
            row(ico('Orbit'), 'Vista de Órbita', 'Nombres, líneas y distancias') +
            row(ico('Compass'), 'Guía por tema', 'Descubre, Explora e Investiga') +
            row(ico('Bird'), 'Mostrar a Pliegue', 'Consejos opcionales', toggle(true)) +
            row(ico('Hand'), 'Ayuda con los gestos') +
            row(ico('Info'), 'Privacidad y fuentes'),
          'tight',
        ),
    ) + guide('Cuando cambies de idioma, seguirás en el mismo paso.'),
  )
add(
  'K04',
  'Ajustes',
  settings,
  'Separar las preferencias comunes del iPad y la experiencia del perfil.',
  'Idioma inmediato en texto, etiquetas, escucha y pistas. El sonido de efectos no silencia VoiceOver. Respetar capacidades del dispositivo. No ocultar la ayuda al desactivar el personaje.',
  'K05 K07 K08 K09 K10 C03 L04',
)
add(
  'K05',
  'Familia · datos locales',
  () =>
    modal(
      settings(),
      'Perfiles y sincronización',
      r(ico('Tablet', 30) + c(b('3 perfiles en este iPad') + sm('Puedes jugar sin conexión.'), 'tight')) +
        hr +
        row(ico('Cloud'), 'Sincronizar con iCloud', 'Opcional', toggle(false)) +
        p(
          'Si lo activas, los perfiles se compartirán con tus dispositivos que usan la misma cuenta de Apple.',
        ) +
        r(go('Ver perfiles', 'Users') + go('Privacidad', 'ShieldCheck'), 'between'),
      624,
    ),
  'Explicar el alcance familiar antes de activar la sincronización.',
  'Omitir interruptor si la compilación no admite sincronización. Usar estados en espera, activo y error. Un cambio de cuenta no debe combinar silenciosamente dos familias.',
  'K11 K01 K10',
)
add(
  'K06',
  'Permiso no concedido',
  () =>
    modal(
      preview(),
      'La cámara está desactivada',
      ctr(
        ico('CameraOff', 60) +
          p('Puedes explorar el modelo en 3D. Si quieres usar la cámara, pide ayuda a una persona adulta.'),
      ) + r(go('Abrir Ajustes', 'Settings') + act('Seguir en 3D'), 'between'),
      630,
    ),
  'Garantizar una salida funcional si no hay permiso.',
  'Reutilizar con textos específicos. Cámara → 3D, ubicación → ciudad, movimiento → manual, avisos → calendario. No insistir al reabrir la sala. El diálogo del sistema lo presenta iPadOS.',
  'H03 H02 H01 F06',
)
add(
  'K07',
  'Lectura y movimiento',
  () =>
    modal(
      settings(),
      'Lectura y movimiento',
      row(ico('AudioLines'), 'Velocidad de lectura', 'Normal') +
        chips(['Despacio', 'Normal', 'Rápido'], 1) +
        go('Escuchar ejemplo', 'Volume2') +
        hr +
        row(ico('Waves'), 'Reducir movimiento', 'También se respeta el ajuste del sistema.', toggle(true)) +
        row(ico('Type'), 'Texto grande', 'Se adapta al tamaño del iPad.', toggle(true)) +
        act('Listo', 'Check'),
      624,
    ),
  'Ofrecer una lectura accesible sin exigir que el niño sepa configurar el sistema.',
  'Nunca reducir el tamaño que pide el sistema. Con texto ampliado usar filas verticales. La reducción de movimiento elimina giros automáticos y conserva la comparación manual.',
  'K04 L05',
)
add(
  'K08',
  'Ayuda · gestos y botones',
  () =>
    modal(
      settings(),
      'Prueba los controles',
      r(
        pic('space', 236, 155) +
          c(h('Mueve el modelo', 3) + sm('Arrastra con un dedo o usa las flechas.'), 'fill'),
      ) +
        row(ico('ZoomIn'), 'Acercar y alejar', 'Pellizca o usa los botones + y −.') +
        row(ico('Focus'), 'Volver al centro', 'Recupera la vista inicial.') +
        row(ico('Keyboard'), 'Usar el teclado', 'Tab para moverte. Intro para elegir.') +
        act('Listo', 'Check'),
      650,
    ),
  'Mostrar equivalentes de gestos donde se necesitan.',
  'Acceso también desde Pliegue y el menú de una sala. Cerrar restituye el foco al control de origen.',
  'A03 F01 I02',
)
add(
  'K09',
  'Preferencias de Órbita',
  () =>
    modal(
      settings(),
      'Vista de Órbita',
      row(ico('Orbit'), 'Dibujar órbitas', 'Muestra los caminos.', toggle(true)) +
        row(ico('Tags'), 'Mostrar nombres', 'La lista de objetos sigue disponible.', toggle(true)) +
        row(
          ico('MoveHorizontal'),
          'Distancias proporcionales',
          'Los planetas parecerán más separados.',
          toggle(false),
        ) +
        p('Los tamaños se adaptan para que puedas ver los planetas.') +
        act('Listo', 'Check'),
    ),
  'Mantener las simplificaciones visibles junto al ajuste.',
  'Cambiar distancias conserva el objeto activo y lo reencuadra. Sin nombres, navegar por Objetos. No modificar la simulación del tiempo.',
  'F01 F04 K04',
)
add(
  'K10',
  'Privacidad y créditos',
  () =>
    modal(
      settings(),
      'Privacidad y fuentes',
      p('Tus perfiles se guardan en este iPad. Si activas iCloud, también pasan a tus otros dispositivos.') +
        row(ico('Shield'), 'Cámara, ubicación y movimiento', 'Se piden al usar cada herramienta.') +
        row(ico('Satellite'), 'Datos de la estación', 'CelesTrak y Where the ISS at?') +
        row(ico('Telescope'), 'Fotos del Hubble', 'NASA / JPL / STScI · PIA01275') +
        row(ico('FileText'), 'Fuentes y licencias', 'Ciencia, modelos e ilustraciones'),
      655,
    ),
  'Explicar qué sale del dispositivo, qué necesita red y dónde consultar cada crédito.',
  'Antes de publicar validar alcance de sincronización de notas y permisos. Los créditos completos y enlaces externos pertenecen al área familiar.',
  'K05 K06 G01',
)
add(
  'K11',
  'iCloud · recuperación',
  () =>
    modal(
      settings(),
      'Sincronización en pausa',
      status('CloudOff', 'No hay espacio en iCloud', 'gold') +
        p('El progreso sigue en este iPad. Comprueba el espacio disponible con una persona adulta.') +
        r(go('Seguir aquí') + act('Reintentar', 'RefreshCw'), 'between'),
    ),
  'No bloquear el uso local por un error de nube.',
  'Distinguir sin cuenta, cuenta cambiada, límite, espera y error local. Reintento idempotente. Nunca reemplazar una colección pendiente con el primer conjunto vacío de la nube.',
  'K05 A01',
)
