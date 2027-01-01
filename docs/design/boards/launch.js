// Initial catalogue. The full catalogue remains available as a stress test.
groups.push('Lanzamiento', 'Aprendizaje guiado')
function launchPage(id, name, render, goal, behavior, links) {
  pages.push({
    id,
    name,
    render,
    goal,
    behavior,
    links: links.split(' '),
    group: 'Lanzamiento',
    w: 1180,
    h: 820,
  })
}
function twoTopics() {
  return grid(
    2,
    [
      ['space', 'Órbita', 'Explora el sistema solar'],
      ['body', 'Anatomía', 'Mueve el brazo derecho'],
    ]
      .map(([img, title, desc]) =>
        box(
          'card r',
          pic(img, 164, 136) + c(h(title, 2) + sm(desc), 'fill tight') + ico('ChevronRight'),
          'height:182px;padding:18px 22px 18px 14px',
        ),
      )
      .join(''),
  )
}
function firstVisit(resume = false) {
  const welcome = r(
    h(resume ? 'Hola, Vega' : '¿Qué quieres investigar?') + ghost('Conoce a Pliegue', 'Bird'),
    'between',
  )
  const hero = box(
    'hero r between',
    stars(57) +
      box('wash', '') +
      c(
        tag(resume ? 'Sigue aquí  ·  Órbita' : 'Para empezar  ·  Órbita') +
          h(resume ? 'Los anillos de Saturno' : 'Los anillos de cerca') +
          p(
            resume
              ? 'Nivel 23   ·   Mira los anillos de lado'
              : '¿De qué están hechos los anillos de Saturno?',
          ) +
          r(act(resume ? 'Continuar' : 'Investigar') + ghost('Mi ruta', 'Route'), '', 'margin-top:10px'),
      ) +
      pic('space', 460, 218),
    'height:281px',
  )
  return homebody(
    welcome + hero + section('Explora por tu cuenta', ghost('Ver temas', 'ArrowRight')) + twoTopics(),
  )
}
launchPage(
  'M01',
  'Inicio · primer día',
  () => firstVisit(),
  'Dar acceso libre e inmediato a dos temas o una primera investigación.',
  'Cargar el perfil local antes de decidir si es primera visita. Investigar abre la explicación manipulable. Tocar un tema abre su modelo. Guía, nombre y cuenta son prescindibles.',
  'S02 S01 F01 I01 M03 K01 A03',
)
launchPage(
  'M02',
  'Inicio · continuar',
  () => firstVisit(true),
  'Recuperar la última investigación del perfil en un toque.',
  'Restaurar nivel, fase, ángulo, predicción y pista. Mi ruta sitúa el nivel entre sus vecinos. Al terminar la misión, proponer la siguiente sin bloquear la exploración.',
  'S09 S01 M03 A04 J01',
)
launchPage(
  'M03',
  'Temas · catálogo inicial',
  () =>
    homebody(
      r(h('Temas') + sm('2 para explorar')) +
        twoTopics() +
        section('Misiones en curso') +
        card(
          listRow(
            'space',
            'El caso de Saturno',
            'Órbita · Nivel 23 · Los anillos de Saturno',
            2,
            go('Continuar', 'Play', 'soft'),
            5,
            'niveles',
          ),
          'tight',
        ) +
        guide('Toca un tema para explorar. Puedes volver a tu misión cuando quieras.'),
      1,
    ),
  'Encontrar Órbita y Anatomía cuando solo hay dos temas.',
  'En el primer uso sin actividad, omitir Misiones en curso. Al crecer el catálogo, introducir la búsqueda y filtros de B01. El destino y la pila se conservan.',
  'F01 I01 S01 S09 B01',
)
