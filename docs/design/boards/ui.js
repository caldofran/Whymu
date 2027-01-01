const pages = [],
  groups = [
    'Inicio',
    'Temas y búsqueda',
    'Misiones y niveles',
    'Reto de Saturno',
    'Tipos de actividad',
    'Órbita',
    'Estación espacial',
    'Cielo y mesa',
    'Anatomía',
    'Mis hallazgos',
    'Familia y ajustes',
    'Otros formatos',
  ]
const add = (id, name, render, goal, behavior, links = '', w = 1180, h = 820) =>
  pages.push({
    id,
    name,
    render,
    goal,
    behavior,
    links: links.split(' ').filter(Boolean),
    w,
    h,
    group: groups['ABCDEFGHIJKL'.indexOf(id[0])],
  })
const box = (cls, html, s = '') => `<div class="${cls}" style="${s}">${html}</div>`
const r = (t, cl = '', s = '') => box('r ' + cl, t, s),
  c = (t, cl = '', s = '') => box('c ' + cl, t, s),
  grid = (n, t, s = '') => box('g', t, `grid-template-columns:repeat(${n},minmax(0,1fr));${s}`),
  card = (t, cl = '', s = '') => c(t, 'card ' + cl, s),
  ctr = (t, cl = '', s = '') => c(t, 'ac jc center ' + cl, s)
const h = (s, n = 1) => `<h${n}>${s}</h${n}>`,
  p = (t) => `<p>${t}</p>`,
  sm = (t) => `<small>${t}</small>`,
  tag = (t) => box('eyebrow', t),
  b = (t) => `<b>${t}</b>`,
  dim = (t) => box('dim', t),
  mint = (t) => box('mint', t),
  hr = '<div class="rule"></div>'
const ico = (key, n = 22) => {
  if (!icons[key]) console.error('icon', key)
  return `<span class="icon" style="width:${n}px;height:${n}px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg></span>`
}
const go = (t, i = '', cl = '', after = '') =>
    box('btn ' + cl, (i ? ico(i) : '') + t + (after ? ico(after) : '')),
  act = (t, i = 'ArrowRight') => go(t, '', 'main', i),
  sq = (i) => go('', i, 'sq'),
  ghost = (t, i = '') => go(t, i, 'ghost'),
  chip = (t, on = false, i = '') => box('chip' + (on ? ' on' : ''), (i ? ico(i, 19) : '') + t),
  chips = (arr, k = 0) => r(arr.map((i, a) => chip(i, a === k)).join(''), 'wrap', 'gap:10px')
const av = (name = 'Vega', col = '', big = false) =>
    box('avatar' + (big ? ' large' : ''), name[0], col ? 'background:' + col : ''),
  profile = (name = 'Vega') => box('btn profile', av(name) + name + ico('ChevronDown', 17)),
  audioBtn = sq('Volume2'),
  tools = r(go('EN', '', 'sq') + audioBtn, 'tight')
const row = (a, t, sub = '', tail = ico('ChevronRight', 22), cl = '') =>
  box('row ' + cl, a + c(b(t) + (sub ? sm(sub) : ''), 'tight fill') + tail)
const toolbar = (a, title = '', tail = tools) => box('toolbar', a + box('center', title) + tail),
  back = (l = 'Volver') => ghost(l, 'ArrowLeft')
const nav = (sel = 0) =>
  box(
    'nav',
    r(pic('bird', 52, 48) + 'Whymu', 'brand tight') +
      r(
        ['Inicio', 'Temas', 'Mis hallazgos']
          .map((x, i) =>
            box('tab' + (i === sel ? ' on' : ''), ico(['House', 'LayoutGrid', 'Bookmark'][i], 21) + x),
          )
          .join(''),
        'tabs',
      ) +
      r(tools + profile(), 'end'),
  )
const homebody = (s, i = 0) => nav(i) + c(s, 'body'),
  scene = (bar, t, cl = '') => c(bar + t, 'scene ' + cl),
  section = (q, more = '') => r(h(q, 2) + more, 'between'),
  status = (i, t, cl = 'mint') => r(ico(i, 20) + t, cl + ' tight small')
const mark = (s, cl = '') => box('mark ' + cl, s),
  bar = (v, thin = false) => box('bar' + (thin ? ' thin' : ''), `<span style="width:${v}%"></span>`)
const modal = (base, title, t, w = 580, close = true) =>
  base +
  box(
    'veil',
    card((title ? r(h(title, 2) + (close ? sq('X') : ''), 'between') : '') + t, 'sheet', 'width:' + w + 'px'),
  )
const toggle = (on) => box('toggle' + (on ? ' on' : ''), '<i></i>')
const slider = (val = 50, left = 'Minus', right = 'Plus', width = 590) =>
  r(
    sq(left) +
      box(
        'slider',
        box(
          'max',
          bar(val) + box('thumb', ico('MoveHorizontal', 23), 'left:' + val + '%'),
          'position:relative',
        ),
      ) +
      sq(right),
    'wide',
    'width:' + width + 'px;gap:33px',
  )
const guide = (t) => r(pic('bird', 65, 51) + c(b(t), 'fill'), 'callout')
const option = (s, sel = false, artwork = '') =>
  card(
    (artwork ? artwork : '') + r(ico(sel ? 'CircleDot' : 'Circle', 24) + s, sel ? 'mint jc' : 'jc'),
    'choice center ac' + (sel ? ' selected' : ''),
  )
const tasktop = (n, total = 3, theme = 'Órbita') =>
  toolbar(
    back('Mi ruta'),
    ctr(
      r(
        total > 6
          ? bar((n * 100) / total)
          : range(total)
              .map((i) => bar(i < n ? 100 : 0))
              .join(''),
        'stepbar tight',
      ) + sm(theme + '  ·  Paso ' + n + ' de ' + total),
      'tight',
    ),
    r(go('EN', '', 'sq') + audioBtn + sq('Ellipsis'), 'tight'),
  )
const foot = (
  label = 'Comprobar',
  left = go('Pista', 'Lightbulb'),
  right = ghost('Reiniciar', 'RotateCcw'),
) => box('controls', left + act(label, label === 'Comprobar' ? '' : 'ArrowRight') + right)
const task = (n, q, sub, content, label = 'Comprobar', theme = 'Órbita', total = 3, footer = '') =>
  scene(
    tasktop(n, total, theme),
    ctr(h(q) + p(sub), 'instruction') + ctr(content, 'fill wide') + (footer || foot(label)),
  )
const badge = (s, i = 'CircleCheck', cl = 'mint') => r(ico(i) + s, 'tight ' + cl)
const themes = [
  [
    'space',
    'Órbita',
    'Saturno|Gran viaje|La estación espacial|Detectives del espacio|Retos de campo|La Luna y sus fases|Viaje planetario|Lunas misteriosas',
  ],
  [
    'body',
    'Anatomía',
    'El brazo derecho|Rodillas en marcha|El latido|El viaje del aire|Los sentidos|La columna',
  ],
  ['light', 'Luz y color', 'Los colores de la luz|Sombras|Espejos|Atrapa un reflejo|Lentes|Luces de teatro'],
  ['plants', 'Plantas', 'Una semilla despierta|Hojas al sol|Un bosque|Raíces|El polen|Frutos viajeros'],
  ['ocean', 'Océanos', 'Vida en el fondo|Un arrecife|Mareas|El agua salada|Olas|La costa'],
  ['earth', 'La Tierra', 'Capas de la Tierra|Volcanes|Cambia el paisaje|Un río|Montañas|Terremotos'],
  ['micro', 'Vida diminuta', 'Tras la lente|Una gota|Células|Del grano al pan|Bajo el suelo|En el estanque'],
  ['chem', 'Química', 'Mezclas|Filtra el agua|Sólido o líquido|Partículas|Cristales|Burbujas'],
  ['engineering', 'Ingeniería', 'Construye un puente|Palancas|Engranajes|Ruedas|Rampas|Una torre'],
  ['sound', 'Sonido', 'Ondas|Haz vibrar una cuerda|El eco|Notas|Tambores|El oído'],
  [
    'prehistory',
    'Prehistoria',
    'Fósiles|Un dinosaurio|Huellas|Un bosque antiguo|Excavación|La edad del hielo',
  ],
  ['weather', 'El tiempo', 'Tormentas|Nubes|Viento|La lluvia|Temperatura|Hielo y nieve'],
  ['magnet', 'Magnetismo', 'Polos|Imanes|La brújula|Materiales|Fuerzas|Motores'],
  ['dna', 'Genética', 'ADN|Parecidos|Variaciones|Familias de plantas|Rasgos|Semillas'],
  ['numbers', 'Matemáticas', 'Patrones|Simetría|¿Cuánto cabe?|Escalas|Medidas|Azar'],
  ['rocks', 'Rocas', 'Espuma de piedra|Minerales|El granito|Arena|Arcilla|Erosión'],
  ['energy', 'Energía', 'Circuitos|Energía solar|Un molino|Baterías|Calor|La linterna'],
  ['animals', 'Animales', 'Huellas|Picos|Camuflaje|Migraciones'],
]
const featured = [
  'Los anillos de cerca',
  'El canto de una moneda',
  'Los anillos de Saturno',
  'Las fotos del Hubble',
  'Una prueba con dos vistas',
]
const catalog = themes.map(([id, title, ms]) => ({
  id,
  title,
  missions: ms
    .split('|')
    .map((name, i) => ({
      id: id + '.m' + (i + 1),
      name,
      steps: undefined,
      challenges: range(
        id === 'space'
          ? [5, 14, 3, 6, 6, 5, 6, 6][i]
          : id === 'animals' || id === 'energy' || (id === 'rocks' && i === 5)
            ? 4
            : 5,
      ).map((j) => ({
        id: id + '.m' + (i + 1) + '.c' + (j + 1),
        title:
          id === 'space' && !i
            ? featured[j]
            : ['Observa', 'Prueba', 'Compara', 'Resuelve', 'Explica'][j % 5] + ' · ' + name,
        format:
          id === 'space'
            ? [
                ['model', 'model', 'model', 'photos', 'compare'][j],
                'choice',
                'choice',
                'choice',
                ['locate', 'order', 'crop', 'event', 'observe', 'locate'][j],
                'model',
                'choice',
                'choice',
              ][i]
            : [
                'model',
                'choice',
                'compare',
                'number',
                'evidence',
                'graph',
                'order',
                'classify',
                'locate',
                'predict',
                'capture',
              ][(i * 3 + j) % 11],
      })),
    })),
}))
