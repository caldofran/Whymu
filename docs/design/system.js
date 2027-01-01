const byId = (id) => document.getElementById(id)
const css = (name) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--' + name)
    .trim()
const view = byId('view')
function tiltPreview() {
  byId('planet').innerHTML = sat(Number(view.value) * 0.005, -11)
  view.setAttribute('aria-valuetext', view.value === '0' ? 'De lado' : view.value + '% de apertura')
}
view.oninput = tiltPreview
const globe = byId('planet')
globe.style.cssText = 'touch-action:none;cursor:grab'
let tracking
globe.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  globe.setPointerCapture(e.pointerId)
  tracking = { y: e.clientY, v: Number(view.value) }
}
globe.onpointermove = (e) => {
  if (!globe.hasPointerCapture(e.pointerId)) return
  view.value = tracking.v - ((e.clientY - tracking.y) * 150) / globe.offsetHeight
  tiltPreview()
}
tiltPreview()
const examples = [
  ['M01', 'space', 'Primera visita', 'Dos temas y acceso directo al modelo'],
  ['S09', 'bird', 'Aprender con Pliegue', 'Explorar, resolver y recordar'],
  ['B01', 'chem', 'Catálogo amplio', 'Buscar y volver al mismo punto'],
  ['J01', 'medal', 'Mis hallazgos', 'Guardar, revisar y enseñar'],
  ['I02', 'body', 'Anatomía', 'Mover, comparar y cambiar de capa'],
  ['G02', 'iss', 'Órbita y estación', 'Reloj, estimaciones y datos antiguos'],
  ['E08', 'light', 'Otros experimentos', 'Predecir, ordenar, clasificar y medir'],
  ['K01', 'moon', 'Perfiles y ajustes', 'Compartir el iPad sin mezclar avances'],
  ['S20', 'earth', 'Tamaños y acceso', 'Vertical, teléfono e idiomas'],
]
byId('destinations').innerHTML = examples
  .map(
    ([code, image, name, description]) =>
      `<a href="boards.html#${code}"><div>${art(image)}</div><div><small>${code}</small><h3>${name}</h3><span>${description}</span></div></a>`,
  )
  .join('')
byId('choices').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const active = b.getAttribute('aria-pressed') !== 'true'
  for (const opt of byId('choices').children) opt.setAttribute('aria-pressed', String(active && opt === b))
  byId('choiceMessage').textContent = active
    ? 'Mi predicción es ' + (b.dataset.answer === 'oval' ? 'un óvalo.' : 'una línea.')
    : 'Puedes seguir sin elegir.'
}
const save = byId('save'),
  simulate = byId('simulate')
save.onclick = () => {
  const failed = simulate.checked
  save.disabled = true
  save.textContent = 'Guardando…'
  setTimeout(() => {
    save.disabled = false
    byId('saveMessage').textContent = failed
      ? 'Se conserva el borrador. Puedes reintentar.'
      : 'Guardado. Puedes repetir la prueba.'
    byId('saveMessage').classList.toggle('error', failed)
    save.textContent = failed ? 'Reintentar' : 'Guardar otra vez'
    simulate.checked = false
  }, 650)
}
let step = 0
function stepDemo() {
  const labels = ['Explora', 'Reto', 'Hallazgo']
  byId('steps').innerHTML = labels
    .map((v, i) => `<span ${i === step ? 'aria-current="step"' : ''}>${i < step ? '✓ ' : ''}${v}</span>`)
    .join('')
  byId('advance').textContent = ['Ir al reto →', 'Comprobar', 'Volver a explorar'][step]
  byId('stepMessage').textContent = labels[step] + ' · Paso ' + (step + 1) + ' de 3'
}
byId('advance').onclick = () => {
  step = (step + 1) % 3
  stepDemo()
}
stepDemo()
byId('hint').onclick = () => {
  const tip = byId('hintContent')
  tip.hidden = !tip.hidden
  byId('hint').textContent = tip.hidden ? 'Pista' : 'Ocultar pista'
  byId('hint').setAttribute('aria-expanded', String(!tip.hidden))
}
const palette = [
  'canvas',
  'surface',
  'raised',
  'decorative-rule',
  'label',
  'secondary',
  'action',
  'on-action',
  'selection',
  'hint',
  'warning',
  'info',
  'destructive',
  'focus',
  'control-edge',
  'disabled',
]
byId('colors').innerHTML = palette
  .map(
    (k) =>
      `<div><div style="background:var(--color-${k})"></div><b>${k}</b> <code>${css('color-' + k)}</code></div>`,
  )
  .join('')
const specimen = {
  title: 'Los anillos de Saturno',
  instruction: 'Busca la vista de lado',
  section: 'El caso de Saturno',
  card: 'Una moneda de perfil',
  body: 'La moneda sigue entera.',
  primary: 'Guardar hallazgo',
  control: 'Volver a explorar',
  meta: 'Misión 5 de 6',
  category: 'ÓRBITA',
}
byId('type').innerHTML = Object.entries(specimen)
  .map(
    ([k, s]) =>
      `<div><code>${k}</code><span style="font:var(--type-${k})">${s}</span><code>${css('type-' + k)
        .split('px ')[0]
        .replaceAll('px', '')}</code></div>`,
  )
  .join('')
for (const n of [4, 8, 12, 14, 16, 18, 20, 24, 28, 32, 38, 42, 56])
  byId('space').innerHTML += `<span><i style="height:var(--space-${n})"></i>${n}</span>`
for (const n of ['hint', 'field', 'card', 'hero', 'sheet', 'button'])
  byId('radii').innerHTML +=
    `<div style="border-radius:var(--radius-${n})">${n} · ${n === 'button' ? 'cápsula' : css('radius-' + n).replace('px', '')}</div>`
for (const [id, prefix, names] of [
  [
    'controls',
    'control',
    [
      'min-hit',
      'target-hit',
      'primary-height',
      'secondary-height',
      'filter-height',
      'option-min-height',
      'thumb',
      'track',
      'gap',
      'focus-ring',
    ],
  ],
  ['motion', 'motion', ['press', 'feedback', 'push', 'celebrate-max', 'reduced-fade-max', 'observe-pause']],
]) {
  byId(id).innerHTML = names
    .map(
      (n) =>
        `<div class="row wide"><code>${n}</code><b>${css(prefix + '-' + n).replace('px', ' pt')}</b></div>`,
    )
    .join('')
}
