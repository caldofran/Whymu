const root = document.getElementById('app'),
  dialog = document.getElementById('panel')
let persisting = true,
  db = {},
  active = 'Vega',
  lang = 'es',
  view = 'route',
  pos = 0,
  phase = 0,
  side = 0,
  picked = [],
  hint = false,
  miss = false,
  scrollAt = 0,
  selectedGroup = 0,
  drag = 0,
  voiceOn = false,
  returnTo = 'route'
const key = 'whymu.design.orbit.1'
if (!designScene)
  try {
    db = JSON.parse(localStorage.getItem(key)) || {}
    active = db.active || active
    lang = db.language || lang
  } catch (e) {
    persisting = false
  }
const T = (es, en) => (lang === 'en' ? en : es),
  unitName = (i) => units[i][lang === 'en' ? 2 : 1],
  num = (n) => String(n).padStart(2, '0')
function user() {
  return (db[active] ??= { done: {}, notes: {}, resume: {}, current: lessons[20].id })
}
const rec = () => lessons[pos],
  item = () => rec()[lang],
  stats = () => Object.keys(user().done).length
const persist = () => {
  if (designScene) return
  try {
    db.active = active
    db.language = lang
    localStorage.setItem(key, JSON.stringify(db))
  } catch (e) {
    persisting = false
  }
}
const announce = (t) => {
  document.getElementById('live').textContent = t
}
const icon = (k, s = 22) =>
  k
    ? `<svg class="icon" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`
    : ''
const picture = (id, cl = '') => `<span class="pic ${cl}" aria-hidden="true">${iconArt(id)}</span>`
const button = (what, title, ico = '', cl = '', attr = '') =>
  `<button data-act="${what}" class="${cl}" ${attr}>${icon(ico)}${title}</button>`
const sq = (a, i, t) => button(a, '', i, 'square', `aria-label="${t}" title="${t}"`)
const primary = (a, t, attr = '') => button(a, t + icon('ArrowRight'), '', 'primary', attr)
const levelWord = () => T('Nivel', 'Level'),
  chapter = () => T('Misión', 'Mission'),
  journey = () => T('Mi ruta', 'My path')
const progress = (n, total) =>
  `<div class="bar" aria-hidden="true"><div style="width:${(n / total) * 100}%"></div></div>`
const badge = (x) => `<span class="eyebrow">${x}</span>`
const clean = (s) => s.replaceAll('*', ''),
  bold = (s) => s.replace(/\*([^*]*)\*/g, '<b>$1</b>')
function writeState() {
  const u = user(),
    id = rec().id
  u.current = id
  u.resume[id] = { phase, side, picked: [...picked], hint, miss, drag }
  persist()
}
function openLesson(n, from = 0, owner = 'route') {
  pos = n
  view = 'class'
  returnTo = owner
  const u = user(),
    prev = u.resume[rec().id]
  phase = from === -1 ? (prev?.phase ?? 0) : from
  side = from === -1 ? prev?.side || 0 : 0
  picked = from === -1 ? prev?.picked || [] : []
  hint = from === -1 && prev?.hint
  miss = from === -1 && prev?.miss
  drag = from === -1 ? (prev?.drag ?? 0) : 0
  if (from !== 3) writeState()
  draw()
}
const titles = () => [
  T('Aprende', 'Learn'),
  T('Observa', 'Observe'),
  T('Reto', 'Challenge'),
  T('Hallazgo', 'Finding'),
]
const profileButton = () =>
  button(
    'person',
    `<span class="avatar" style="background:${active === 'Vega' ? teal : active === 'Leo' ? yellow : '#c8b3ff'}">${active[0]}</span><span class="pname">${active}</span>${icon('ChevronDown', 18)}`,
    '',
    'person',
    `aria-label="${T('Cambiar perfil', 'Switch profile')} · ${active}"`,
  )
const locale = () =>
  button('lang', T('EN', 'ES'), '', 'square', `aria-label="${T('Cambiar a inglés', 'Switch to Spanish')}"`)
function controls() {
  return `<div class="row tools">${locale()}${view === 'class' ? sq('listen', 'Volume2', T('Escuchar', 'Listen')) : sq('search', 'Search', T('Buscar niveles', 'Search levels'))}${profileButton()}</div>`
}
function topNav() {
  if (designScene?.route)
    return `<header>${button('route', 'Inicio', 'ArrowLeft', 'plain')}<h2>Mi ruta</h2>${controls()}</header>`
  return `<header><div class="brand">${picture('bird')}Whymu</div><nav>${button('route', journey(), 'Route', view === 'route' ? 'active' : '')}${button('notes', T('Hallazgos', 'Findings'), 'Bookmark', view === 'notes' ? 'active' : '')}</nav>${controls()}</header>`
}
const counts = (u) => lessons.slice(u * 5, u * 5 + 5).filter((l) => user().done[l.id]).length
const currentIndex = () => lessons.findIndex((x) => x.id === user().current)
const nextOpen = (start = 0) => {
  for (let i = 0; i < 30; i++) {
    const j = (start + i) % 30
    if (!user().done[lessons[j].id]) return j
  }
  return -1
}
function journeyRow(j, search = false) {
  const l = lessons[j],
    u = user(),
    n = l[lang],
    done = u.done[l.id],
    recent = u.resume[l.id],
    hot = !done && j === (u.done[u.current] ? nextOpen(currentIndex() + 1) : currentIndex()),
    st = done ? T('Repasar', 'Review') : recent ? T('Continuar', 'Resume') : T('Empezar', 'Start')
  return button(
    'entry-' + j,
    `<span class="number">${done ? icon('Check') : num(j + 1)}</span>${picture(l.pic)}<span class="grow"><strong>${n.title}</strong><span class="hook">${search ? levelWord() + ' ' + (j + 1) + ' · ' + unitName(Math.floor(j / 5)) : n.hook}</span></span><span class="entryAction">${st}${icon(hot ? 'ArrowRight' : 'ChevronRight', 20)}</span>`,
    '',
    'entry ' + (done ? 'done' : hot ? 'hot' : ''),
    `aria-label="${levelWord()} ${j + 1}. ${n.title}. ${st}"`,
  )
}
function route() {
  let n = stats()
  return (
    topNav() +
    `<div class="route-layout">
<aside><div class="summary"><div class="row between"><h1>${T('Órbita', 'Orbit')}</h1>${sq('sources', 'Info', T('Fuentes y materiales', 'Sources and materials'))}</div>
<div class="between row progressText"><strong>${n} ${T('de 30 niveles', 'of 30 levels')}</strong><span>${Math.round((n * 100) / 30)} %</span></div>${progress(n, 30)}</div>
<div class="sectionLabel">${T('Misiones', 'Missions')}</div>
<div class="unitNav">${units.map((u, i) => button('goto-' + i, `${picture(u[3])}<span class="grow">${unitName(i)}</span><small>${counts(i)}/5</small>`, '', 'unit ' + (i === selectedGroup ? 'chosen' : ''))).join('')}</div>
${n === 30 ? button('diploma', T('Ruta completada', 'Path complete'), 'Award', 'stretch') : button('resume', T('Seguir mi ruta', 'Continue my path'), 'CirclePlay', 'resume stretch')}</aside>
<div id="list" aria-label="${journey()}" tabindex="0">${units
      .map(
        (u, i) =>
          `<section class="mission" id="group${i}"><div class="banner unit${i}">${stars(42)}<div class="banText">${badge(chapter() + ' ' + num(i + 1))}<h2>${unitName(i)}</h2><p>${levelWord()} ${5 * i + 1} – ${5 * i + 5} &nbsp;·&nbsp; ${counts(i)} ${T('de 5 completos', 'of 5 complete')}</p></div>${picture(u[3])}</div><div class="entries">${range(
            5,
          )
            .map((j) => journeyRow(5 * i + j))
            .join('')}</div></section>`,
      )
      .join('')}</div></div>`
  )
}
function notes() {
  const saved = Object.keys(user().notes)
    .filter((k) => user().notes[k])
    .reverse()
  return (
    topNav() +
    `<div class="library"><div class="row between"><h1>${T('Mis hallazgos', 'My findings')}</h1>${badge(saved.length + ' / 30')}</div>${
      saved.length
        ? `<div class="shelf">${saved
            .map((key) => {
              const n = lessons.findIndex((x) => x.id === key),
                l = lessons[n]
              return button(
                'note-' + n,
                picture(l.pic) +
                  badge(levelWord() + ' ' + (n + 1)) +
                  `<strong>${l[lang].title}</strong><p>${l[lang].why}</p>`,
                '',
                'record',
              )
            })
            .join('')}</div>`
        : `<div class="empty">${picture('bird')}<h2>${T('¿Qué quieres recordar?', 'What would you like to remember?')}</h2><p>${T('Al completar un nivel, guarda la idea para enseñársela a alguien.', 'When you finish a level, save your discovery to show someone.')}</p>${primary('route', journey())}</div>`
    }</div>`
  )
}
function stepper() {
  return `<header class="studyHead">${button('route', journey(), 'ArrowLeft', 'plain')}<div class="steps">${titles()
    .map(
      (t, n) =>
        `<div class="step ${n === phase ? 'here' : n < phase ? 'past' : ''}" ${n === phase ? 'aria-current="step"' : ''}><i></i>${t}</div>`,
    )
    .join('')}</div>${controls()}</header>`
}
const pillTitle = () => badge(levelWord() + ' ' + num(pos + 1) + '  ·  ' + unitName(Math.floor(pos / 5)))
const listen = () => button('listen', T('Escuchar', 'Listen'), 'Volume2', 'plain voice')
const label = (t) => `<div class="caption">${t}</div>`
const sample = (b, sm = false) =>
  `<div class="hubble ${b ? 'later' : ''}" role="img" aria-label="${b ? T('Una línea muy fina cruza el planeta', 'A very thin line crosses the planet') : T('Dos bandas visibles rodean el planeta', 'Two visible bands surround the planet')}"></div>`
const credit = 'NASA / JPL / STScI · PIA01275'
function panelArt(B, final = false) {
  const l = rec(),
    t = item(),
    real = l.id === 'hubble'
  return `<figure class="figure ${real ? 'photo' : ''}">${stars(27)}<div class="art" role="img" aria-label="${B ? t.right : t.left}">${real ? sample(B) : renderDiagram(l.id, B, final ? 3 : phase)}</div>${label(real ? credit : l.id === 'scale' && B ? T('Diámetros aproximados', 'Approximate diameters') : T('Modelo ilustrado · Sin escala', 'Illustration · Not to scale'))}</figure>`
}
function recallControl() {
  if (!rec().recall) return ''
  let prev = lessons.find((x) => x.id === rec().recall)
  return button('recall', T('Recordar · ', 'Recall · ') + prev[lang].title, 'Lightbulb', 'plain recall')
}
function idea() {
  const l = rec(),
    t = item()
  return `<div class="intro split">${panelArt(false)}<article>${pillTitle()}<h1>${t.title}</h1><h2>${t.hook}</h2><p class="reading">${bold(t.idea)}</p><div class="launch">${primary('start', T('Ver el ejemplo', 'See an example'))}${listen()}</div>${recallControl()}</article></div>`
}
const toggles = () =>
  `<div class="switcher">${[0, 1].map((j) => button('side-' + j, j ? item().b : item().a, '', side === j ? 'chosen' : '', `aria-pressed="${side === j}"`)).join('')}</div>`
function observe() {
  let t = item()
  return `<div class="intro split observe"><div class="scene">${panelArt(side)}${toggles()}</div><article>${pillTitle()}<h1>${t.hook}</h1><div aria-live="polite" class="demo"><div class="row">${picture('bird')}<strong>${side ? t.b : t.a}</strong></div><p>${side ? t.right : t.left}</p></div><div class="launch">${side ? primary('challenge', T('Probar el reto', 'Try the challenge')) : primary('side-1', T('Ver el cambio', 'See the change'))}</div>${button('backIdea', T('Volver a la idea', 'Back to the idea'), 'ChevronLeft', 'plain back')}</article></div>`
}
function slider() {
  const a = item().answers
  return `<div class="model"><div id="rings" role="img" aria-label="${a[drag === 50 ? 1 : drag < 50 ? 0 : 2]}">${sat(0.4 - drag * 0.008, 0)}</div><div class="track">${sq('less', 'ChevronLeft', T('Subir la vista', 'Raise the view'))}<input aria-label="${T('Punto de vista', 'Viewpoint')}" type="range" min="0" max="100" step="1" value="${drag}">${sq('more', 'ChevronRight', T('Bajar la vista', 'Lower the view'))}</div><div class="row between angleLabels">${a.map((x, j) => button('at-' + j, x, '', 'plain')).join('')}</div></div>`
}
function challenge() {
  const l = rec(),
    t = item(),
    order = l.mode === 'order',
    multi = l.mode === 'multi',
    photoMode = l.mode === 'photo',
    isSlider = l.mode === 'slider'
  let g = order
    ? T(
        'Toca en orden. Vuelve a tocar una opción para quitarla.',
        'Tap in order. Tap an item again to remove it.',
      )
    : multi
      ? T('Marca dos opciones.', 'Pick two choices.')
      : isSlider
        ? T('Arrastra sobre Saturno o toca una posición.', 'Drag on Saturn or tap a position.')
        : T('Elige una respuesta.', 'Choose an answer.')
  let ready = isSlider || picked.length === l.correct.length
  return `<div class="exercise"><section>${pillTitle()}<h1>${t.q}</h1><p>${g}</p></section>
<div class="activity">${
    isSlider
      ? slider()
      : `${!photoMode && !l.images ? picture(l.pic, 'qPic') : ''}<div class="options ${photoMode ? 'photos' : ''} ${l.images ? 'pictures' : ''}">${t.answers
          .map((x, j) => {
            let selected = picked.includes(j)
            return button(
              'pick-' + j,
              `${photoMode ? sample(j) : l.images ? picture(l.images[j]) : ''}<span class="choiceLabel">${order ? `<i>${selected ? picked.indexOf(j) + 1 : '·'}</i>` : icon(selected ? 'CircleDot' : 'Circle')}${x}</span>`,
              '',
              selected ? 'option chosen' : 'option',
              `aria-pressed="${selected}"`,
            )
          })
          .join('')}</div>${photoMode ? label(credit) : ''}`
  }</div>
${miss || hint ? `<div class="feedback" role="status">${picture('bird')}<div>${miss ? '<strong>' + T('Inténtalo otra vez. ', 'Try again. ') + '</strong>' : ''}${t.hint}</div></div>` : ''}
<div class="actions">${button('hint', hint || miss ? T('Ocultar pista', 'Hide hint') : T('Pista', 'Hint'), 'Lightbulb')}${button('check', T('Comprobar', 'Check'), '', 'primary', ready ? '' : 'disabled')}${button('review', inLab() ? T('Explorar de nuevo', 'Explore again') : T('Ver ejemplo', 'Example'), 'Eye', 'plain')}</div></div>`
}
function result() {
  const t = item(),
    saved = user().notes[rec().id],
    next = nextOpen(pos + 1),
    from = returnTo === 'notes'
  let group = Math.floor(pos / 5),
    complete = counts(group) === 5
  const finalArt = rec().mode === 'slider' ? rememberViews() : panelArt(true, true)
  return `<div class="intro split result">${finalArt}<article><div class="status">${icon('CircleCheck')}${from ? T('Mi hallazgo', 'My finding') : T('Nivel completado', 'Level complete')} · ${num(pos + 1)}</div><h1>${t.title}</h1><p class="reading">${t.why}</p>${predictionSummary()}
<div class="launch">${from ? primary('again', T('Repasar', 'Review')) : complete ? primary('summary', T('Cerrar misión', 'Wrap up')) : primary(next < 0 ? 'diploma' : 'next', next < 0 ? T('Ver mi ruta', 'See my path') : levelWord() + ' ' + (next + 1))}
${button('save', saved ? T('Guardado', 'Saved') : T('Guardar hallazgo', 'Save finding'), saved ? 'BookmarkCheck' : 'Bookmark', saved ? 'saved' : '', saved ? 'disabled' : '')}</div>
${from ? button('notes', T('Mis hallazgos', 'My findings'), 'ChevronLeft', 'plain back') : button('again', T('Volver a aprender', 'Learn again'), 'RotateCcw', 'plain back')}</article></div>`
}
function redraw() {
  if (inLab() && phase < 2) {
    root.innerHTML = lessonStage()
    initScene()
    return
  }
  root.innerHTML =
    (inLab() ? questionStage() : stepper()) +
    `<div class="stage">${[idea, observe, challenge, result][phase]()}</div>`
  if (phase === 2 && rec().mode === 'slider') wireChallenge()
  if (phase === 3 && rec().mode === 'slider') paintMemory()
}
function syncScroll() {
  let list = document.getElementById('list')
  if (!list) return
  scrollAt = list.scrollTop
  let active = 0,
    base = list.getBoundingClientRect().top
  list.querySelectorAll('.mission').forEach((el, i) => {
    if (el.getBoundingClientRect().top < base + 150) active = i
  })
  if (scrollAt + list.clientHeight >= list.scrollHeight - 4) active = 5
  if (selectedGroup !== active) {
    selectedGroup = active
    document.querySelectorAll('.unit').forEach((el, i) => {
      el.classList.toggle('chosen', i === active)
      if (i === active && innerWidth < 880) el.parentNode.scrollLeft = el.offsetLeft - 16
    })
  }
}
function jump(i) {
  let list = document.getElementById('list'),
    dest = document.getElementById('group' + i)
  list.scrollTop += dest.getBoundingClientRect().top - list.getBoundingClientRect().top
  syncScroll()
}
function draw(reset = true) {
  leaveLab()
  document.body.classList.toggle('workshop', view === 'class' && inLab() && phase < 2)
  document.documentElement.lang = lang
  document.body.dataset.view = view
  if (view === 'class') redraw()
  else if (view === 'route') {
    root.innerHTML = route()
    const list = document.getElementById('list')
    list.scrollTop = scrollAt
    list.addEventListener('scroll', syncScroll, { passive: true })
    syncScroll()
  } else root.innerHTML = notes()
  if (!persisting)
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="localOnly">${T('Progreso solo en esta visita', 'Progress only for this visit')}</div>`,
    )
  if (reset) {
    window.scrollTo(0, 0)
    let header = root.querySelector('h1')
    if (header) {
      header.tabIndex = -1
      header.focus({ preventScroll: true })
    }
  }
}

let lastFocus,
  playing = false,
  utter = null
function modal(title, content) {
  lastFocus = document.activeElement
  dialog.innerHTML = `<div class="row between"><h2 id="modalTitle">${title}</h2>${sq('close', 'X', T('Cerrar', 'Close'))}</div>${content}`
  dialog.setAttribute('aria-labelledby', 'modalTitle')
  dialog.showModal()
}
const normal = (x) =>
  x
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
function matches(x) {
  const found = lessons.flatMap((l, i) =>
    [
      l.es.title,
      l.en.title,
      l.es.hook,
      l.en.hook,
      l.es.idea,
      l.en.idea,
      unitName(Math.floor(i / 5)),
      String(i + 1),
    ].some((t) => normal(t).includes(normal(x)))
      ? [journeyRow(i, true)]
      : [],
  )
  dialog.querySelector('.matches').innerHTML =
    found.join('') || T('Prueba con «Luna» o «Saturno».', 'Try “Moon” or “Saturn”.')
}
const searchLessons = () => {
  modal(
    T('Buscar en los 30 niveles', 'Search all 30 levels'),
    `<input id="query" type="search" aria-label="${T('Buscar', 'Search')}" placeholder="${T('Prueba con «anillos»', 'Try “rings”')}"><div class="matches"></div>`,
  )
  let q = document.getElementById('query')
  q.focus()
  q.oninput = () => matches(q.value)
  matches('')
}
const profiles = () =>
  modal(
    T('¿Quién investiga?', 'Who is exploring?'),
    `<div class="profiles">${['Vega', 'Leo', 'Luna'].map((name, i) => button('setuser-' + i, `<span class="avatar" style="background:${[teal, yellow, '#c8b3ff'][i]}">${name[0]}</span><strong>${name}</strong><small>${Object.keys(db[name]?.done || {}).length} / 30</small>`, '', active === name ? 'chosen' : '')).join('')}</div><p>${T('Cada perfil guarda su propia ruta en este navegador.', 'Each profile saves a separate path in this browser.')}</p>`,
  )
function finish() {
  modal(
    T('¡Has completado Órbita!', 'Orbit complete!'),
    `<div class="empty">${picture('galaxy')}<h2>30 / 30</h2><p>${T('De la luz del Sol a la Vía Láctea. Elige un hallazgo y explica lo que descubriste.', 'From sunlight to the Milky Way. Pick a finding and explain your discovery.')}</p>${primary('notes', T('Ver mis hallazgos', 'My findings'))}${button('route', journey(), 'Route')}</div>`,
  )
}
function markSound(on) {
  playing = on
  root.querySelectorAll('[data-act="listen"]').forEach((b) => {
    b.innerHTML =
      icon(on ? 'Pause' : 'Volume2') +
      (b.classList.contains('voice') ? (on ? T('Parar', 'Stop') : T('Escuchar', 'Listen')) : '')
    b.setAttribute('aria-label', on ? T('Detener lectura', 'Stop reading') : T('Escuchar', 'Listen'))
  })
}
function stop() {
  if (playing) {
    utter = null
    window.speechSynthesis?.cancel()
    markSound(false)
  }
}
function readAloud() {
  if (playing) {
    stop()
    return
  }
  let t = item(),
    s = clean(
      [
        t.title + '. ' + t.hook + ' ' + t.idea,
        t.hook + ' ' + (side ? t.b + '. ' + t.right : t.a + '. ' + t.left),
        t.q + ' ' + t.answers.join('. ') + (hint || miss ? '. ' + t.hint : ''),
        phase === 3 ? rememberText() : t.why,
      ][phase],
    )
  const fallback = () =>
    modal(
      T('Lectura en pantalla', 'On-screen reading'),
      `<p>${T('No hay voz disponible.', 'No voice is available.')}</p><p>${s}</p>`,
    )
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    fallback()
    return
  }
  const u = new SpeechSynthesisUtterance(s)
  utter = u
  u.lang = T('es-ES', 'en-GB')
  u.rate = 0.88
  u.onend = () => {
    if (utter === u) markSound(false)
  }
  u.onerror = () => {
    if (utter === u) {
      markSound(false)
      fallback()
    }
  }
  markSound(true)
  speechSynthesis.speak(u)
}
function updateAngle(v) {
  drag = Math.min(100, Math.max(0, v))
  let input = document.querySelector('[type=range]')
  input.value = drag
  let snap = Math.abs(drag - 50) <= 3 ? 0 : (50 - drag) * 0.008
  document.getElementById('rings').innerHTML = sat(snap, 0)
  const name = item().answers[snap === 0 ? 1 : drag < 50 ? 0 : 2]
  document.getElementById('rings').setAttribute('aria-label', name)
  input.setAttribute('aria-valuetext', name + ' · ' + drag + '%')
  if (miss) {
    miss = false
    root.querySelector('.feedback')?.remove()
  }
  writeState()
}
root.addEventListener('input', (e) => {
  if (e.target.type === 'range' && e.target.closest('.track')) updateAngle(+e.target.value)
})
function action(a) {
  if (labEvent(a)) return
  const [type, p] = a.split('-'),
    n = +p
  if (a === 'listen') {
    readAloud()
    return
  }
  stop()
  if (dialog.open) dialog.close()
  let u = user(),
    l = rec(),
    t = item(),
    reset = true,
    focusAfter = ''
  switch (type) {
    case 'close':
      return
    case 'recall': {
      const old = lessons.find((x) => x.id === l.recall),
        data = old[lang]
      modal(
        data.title,
        '<div class="peek">' +
          (old.mode === 'photo' ? sample(1) : renderDiagram(old.id, true, 1)) +
          '</div><p>' +
          bold(data.idea) +
          '</p>' +
          button('close', T('Volver a mi nivel', 'Back to my level'), 'ChevronLeft'),
      )
      return
    }
    case 'summary': {
      const k = Math.floor(pos / 5),
        m = nextOpen(pos + 1)
      modal(
        unitName(k),
        '<div class="status">' +
          icon('Award') +
          T('5 de 5 niveles completados', '5 of 5 levels complete') +
          '</div><div class="summaryRecap">' +
          lessons
            .slice(k * 5, k * 5 + 5)
            .map(
              (v, i) =>
                '<details><summary>' +
                num(k * 5 + i + 1) +
                ' · ' +
                v[lang].title +
                '</summary><p>' +
                v[lang].why +
                '</p></details>',
            )
            .join('') +
          '</div><div class="prompt">' +
          badge(T('Cuéntaselo a alguien', 'Tell someone')) +
          '<p>' +
          transfers[k][lang === 'es' ? 0 : 1] +
          '</p></div>' +
          primary(
            m < 0 ? 'diploma' : 'next',
            m < 0 ? T('Ver mi logro', 'See my award') : T('Continuar al nivel ', 'Go to level ') + (m + 1),
          ),
      )
      return
    }
    case 'person':
      profiles()
      return
    case 'setuser':
      voiceOn = false
      active = ['Vega', 'Leo', 'Luna'][n]
      view = 'route'
      scrollAt = 0
      selectedGroup = 0
      persist()
      draw()
      jump(Math.floor(currentIndex() / 5))
      return
    case 'lang':
      lang = T('en', 'es')
      persist()
      draw(false)
      return
    case 'search':
      searchLessons()
      return
    case 'sources':
      modal(
        T('Cómo funciona Órbita', 'How Orbit works'),
        `<p>${T('En Saturno puedes mover los objetos mientras Pliegue te habla. Toca Oír para escucharlo. En todos los niveles puedes volver a explorar sin perder tu respuesta.', 'In the Saturn mission, move the objects as Pliegue guides you. Tap Listen to hear the guide. You can explore again in any level without losing your answer.')}</p><p>${T('Elige cualquier nivel. Las imágenes son modelos simplificados, salvo las fotos del Hubble. El progreso se guarda en este navegador.', 'Pick any level. The illustrations are simplified models, except for the Hubble photos. Progress stays in this browser.')}</p><h3>${T('Fuentes para familias', 'Sources for families')}</h3><div class="sourceLinks">${Object.entries(
          sources,
        )
          .map(
            ([k, url]) =>
              `<a href="${url}" target="_blank" rel="noopener noreferrer">NASA · ${{ sun: T('Sol', 'Sun'), earth: T('Tierra', 'Earth'), moon: T('Fases', 'Phases'), eclipse: T('Eclipses', 'Eclipses'), solar: T('Sistema solar', 'Solar system'), sizes: T('Escalas', 'Sizes'), saturn: T('Saturno', 'Saturn'), hubble: 'Hubble PIA01275', optics: T('Telescopio', 'Telescope'), iss: 'ISS', stars: T('Estrellas', 'Stars'), galaxy: T('Galaxias', 'Galaxies') }[k]}</a>`,
          )
          .join('')}</div>`,
      )
      return
    case 'goto':
      jump(n)
      return
    case 'notes':
    case 'route':
      view = type
      draw()
      return
    case 'resume': {
      const k = currentIndex(),
        v = u.done[u.current] ? nextOpen(k + 1) : k
      if (v < 0) finish()
      else {
        jump(Math.floor(v / 5))
        openLesson(v, -1)
      }
      return
    }
    case 'note':
      openLesson(n, 3, 'notes')
      return
    case 'entry':
      if (view !== 'route' || Math.floor(n / 5) !== selectedGroup) {
        view = 'route'
        draw(false)
        jump(Math.floor(n / 5))
      }
      openLesson(n, u.done[lessons[n].id] && !u.resume[lessons[n].id] ? 0 : -1)
      return
    case 'again':
      if (inLab()) {
        user().experiments ??= {}
        user().experiments[rec().id] = initialExperiment(chapterStep())
      }
      openLesson(pos)
      return
    case 'start':
      phase = 1
      side = 0
      break
    case 'side': {
      const before = side
      side = n
      writeState()
      draw(false)
      root.querySelector('[data-act="' + a + '"]').focus({ preventScroll: true })
      if (before !== n) animateExample(before, n)
      return
    }
    case 'backIdea':
      phase = 0
      break
    case 'challenge':
      if (inLab() && phase === 0 && rec().mode === 'slider') drag = 50
      phase = 2
      break
    case 'review':
      phase = 1
      side = 1
      break
    case 'less':
    case 'more':
    case 'at':
      updateAngle(type === 'at' ? n * 50 : drag + (type === 'more' ? 10 : -10))
      return
    case 'pick': {
      miss = false
      if (['order', 'multi'].includes(l.mode)) {
        if (picked.includes(n)) picked = picked.filter((i) => i !== n)
        else {
          if (picked.length >= l.correct.length) picked.shift()
          picked.push(n)
        }
      } else picked = [n]
      focusAfter = a
      reset = false
      announce(picked.map((k, j) => j + 1 + ' ' + t.answers[k]).join('. '))
      break
    }
    case 'hint':
      hint = !(miss || hint)
      miss = false
      reset = false
      focusAfter = a
      announce(hint ? t.hint : '')
      break
    case 'check': {
      const ans = l.mode === 'multi' ? [...picked].sort() : picked
      const ok = l.mode === 'slider' ? drag >= 82 : ans.join() === l.correct.join()
      if (ok) {
        phase = 3
        u.done[l.id] = true
        u.current = l.id
        delete u.resume[l.id]
        persist()
        draw()
        announce(t.why)
        return
      }
      miss = true
      hint = false
      if (['order', 'multi'].includes(l.mode)) picked = []
      announce(t.hint)
      reset = false
      focusAfter = 'hint'
      break
    }
    case 'save':
      u.notes[l.id] = l.id === 'edge' ? { guess: labState().guess } : true
      persist()
      draw(false)
      announce(T('Guardado para ', 'Saved for ') + active)
      return
    case 'next': {
      let v = nextOpen(pos + 1)
      if (v < 0) finish()
      else {
        view = 'route'
        draw(false)
        jump(Math.floor(v / 5))
        openLesson(v, -1)
      }
      return
    }
    case 'diploma':
      finish()
      return
  }
  writeState()
  draw(reset)
  if (focusAfter) root.querySelector('[data-act="' + focusAfter + '"]')?.focus({ preventScroll: true })
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('button[data-act]')
  if (b && !b.disabled) action(b.dataset.act)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open && view !== 'route') action('route')
})
window.addEventListener('pagehide', () => {
  quietLab()
  stop()
})
draw()
if (currentIndex() >= 5) jump(Math.floor(currentIndex() / 5))
const deep = /^#nivel-(\d+)$/.exec(location.hash)
if (!designScene) {
  if (deep && +deep[1] >= 1 && +deep[1] <= 30) {
    jump(Math.floor((+deep[1] - 1) / 5))
    openLesson(+deep[1] - 1, -1)
  } else if (location.hash !== '#ruta') {
    let start = currentIndex()
    if (start < 20 || start > 24 || user().done[lessons[start].id]) {
      start = lessons.findIndex((l, i) => i >= 20 && i < 25 && !user().done[l.id])
      if (start < 0) start = 20
    }
    jump(4)
    openLesson(start, -1)
  }
}
function animateExample(a, b) {
  if (
    !['perspective', 'edge', 'distance'].includes(rec().id) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const target = document.querySelector('.scene .art'),
    now = performance.now(),
    id = rec().id
  function paintFrame(ts) {
    if (!target.isConnected) return
    let q = Math.min(1, (ts - now) / 650),
      f = a + (b - a) * (0.5 - 0.5 * Math.cos(q * Math.PI))
    if (q >= 1) {
      target.innerHTML = renderDiagram(id, b)
      return
    }
    target.innerHTML = svg(
      id === 'edge'
        ? planet(sat(0.4 - 0.24 * f, 0), 300, 178, 573)
        : id === 'perspective'
          ? planet(coin(1 - 0.96 * f), 300, 180, 339)
          : '<rect x="95" y="27" width="410" height="304" rx="24" stroke="#7993bb" stroke-width="2" fill="none"/>' +
            planet(orb('#f89355', 'cloud'), 300, 180, 246 - 179 * f),
      '0 0 600 360',
    )
    requestAnimationFrame(paintFrame)
  }
  requestAnimationFrame(paintFrame)
}
