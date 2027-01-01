const frame = (q) => box('screen ' + q.id, q.render(), 'width:' + q.w + 'px;height:' + q.h + 'px')
const viewer = document.querySelector('#viewer')

viewer.innerHTML = `<header><a class="between2 wideOnly" href="index.html">${pic('bird', 43, 40)}<strong>Laboratorio</strong></a><div class="end"></div><button id="index">${ico('LayoutList', 19)} Índice</button><select id="flow" aria-label="Recorrido">${Object.keys(
  routes,
)
  .map((x) => '<option>' + x + '</option>')
  .join(
    '',
  )}</select><button id="detail" class="tint" aria-label="Mostrar u ocultar especificación">${ico('PanelRight', 19)} <span class="wideOnly">Especificación</span></button><button id="measure" aria-label="Medir un elemento" aria-pressed="false" title="Medir elementos de la lámina">${ico('Ruler', 19)}<span class="extra">Medir</span></button><button id="full" title="Ampliar lámina" aria-label="Ampliar lámina">${ico('Maximize', 18)}</button></header>
<div id="workbench"><div id="stage"><div id="shell"></div></div><aside id="notes"></aside></div>
<footer><button class="hide turn" id="index2" aria-label="Índice">${ico('LayoutList', 19)}</button><div id="caption" aria-live="polite"></div><span class="meta extra">Láminas de diseño · usa las flechas para avanzar</span><div class="between2"><button id="prev" aria-label="Anterior">${ico('ArrowLeft', 19)}</button><span id="counter"></span><button id="next" aria-label="Siguiente">${ico('ArrowRight', 19)}</button></div></footer>
<dialog id="picker"><form method="dialog"><input id="query" placeholder="Busca una pantalla, sección o código…" aria-label="Buscar pantalla"><button aria-label="Cerrar índice">${ico('X', 18)}</button></form><article id="entries"></article></dialog>`
const el = (id) => document.getElementById(id)
const findPage = (id) => pages.find((q) => q.id === id)
const link = (id) =>
  `<a href="#${id}" class="${location.hash === '#' + id ? 'current' : ''}"><i>${id}</i>${findPage(id).name}</a>`
const index = () => {
  let x = el('query')
    .value.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
  el('entries').innerHTML =
    [...groups.slice(-2), ...groups.slice(0, -2)]
      .map((g) => {
        const rows = pages.filter(
          (q) =>
            q.group === g &&
            [q.id, q.name, g]
              .join(' ')
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .includes(x),
        )
        return rows.length
          ? '<h3>' +
              g +
              '  ·  ' +
              rows.length +
              '</h3><section>' +
              rows.map((q) => link(q.id)).join('') +
              '</section>'
          : ''
      })
      .join('') || '<p>Sin resultados. Prueba «Órbita» o «D02».</p>'
}
let current,
  routeIds = () => routes[el('flow').value]
function scale() {
  if (!current || !el('shell')?.firstChild) return
  let a = el('stage'),
    pad = a.clientWidth < 600 ? 14 : 44,
    s = Math.min((a.clientWidth - pad) / current.w, (a.clientHeight - pad) / current.h, 1.8)
  el('shell').style.cssText = `width:${current.w * s}px;height:${current.h * s}px`
  el('shell').firstChild.style.transform = 'scale(' + s + ')'
}
function show() {
  let q = (current = findPage(location.hash.slice(1)) || findPage('M01'))
  if (!routeIds().includes(q.id)) el('flow').selectedIndex = 0
  let idx = routeIds().indexOf(q.id)
  el('shell').innerHTML = frame(q)
  clearMark()
  if (el('measure').getAttribute('aria-pressed') === 'true') measurement(null)
  el('notes').innerHTML =
    `<div class="tint">${q.id} &nbsp; / &nbsp; ${q.group}</div><h2>${q.name}</h2><p class="role ${q.status}">${{ primary: 'Referencia actual', pattern: 'Patrón de interfaz', scale: 'Catálogo ampliado', previous: 'Versión anterior' }[q.status]}</p>${q.replacedBy ? '<div class="meta">Para implementar, consulta</div>' + link(q.replacedBy) : ''}${q.level ? '<a class="live" href="saturn.html#' + (q.id === 'S01' ? 'ruta' : 'nivel-' + q.level) + '">Probar en Órbita ↗</a>' : ''}<span class="meta">${q.w} × ${q.h} pt  ·  ${q.w === 390 ? (q.id === 'L09' ? 'Extensión' : 'iPhone') : 'iPad'}</span><p>${q.goal}</p><h3>Para desarrollo</h3><p>${q.behavior}</p><h3>Vistas relacionadas</h3>${q.links.map(link).join('')}<h3>Alcance</h3><div class="meta">Diseño de referencia con datos de muestra. Las acciones de la app están dibujadas. Recorre las pantallas con el índice, los enlaces y las flechas. Puedes desplazar las listas largas.</div>`
  el('notes').scrollTop = 0
  el('prev').disabled = !idx
  el('next').disabled = idx === routeIds().length - 1
  el('counter').textContent = idx + 1 + ' / ' + routeIds().length
  el('caption').innerHTML =
    `<span class="tint">${q.id}</span><span class="wideOnly meta">${q.group} / </span><strong>${q.name}</strong>`
  document.title = q.id + ' · ' + q.name + ' — Whymu'
  scale()
}
function advance(i) {
  let dest = routeIds()[routeIds().indexOf(current.id) + i]
  if (dest) location.hash = dest
}
function openIndex() {
  el('query').value = ''
  index()
  el('picker').showModal()
  el('picker').scrollTop = 0
  el('query').focus()
}
el('index').onclick = el('index2').onclick = openIndex
el('query').oninput = index
el('picker').onclick = (e) => {
  if (e.target.closest('a')) el('picker').close()
}
el('prev').onclick = () => advance(-1)
el('next').onclick = () => advance(1)
el('flow').onchange = () => {
  location.hash = routeIds()[0]
  el('flow').blur()
  show()
}
el('detail').onclick = () => {
  el('notes').classList.toggle('hide')
  el('detail').classList.toggle('tint', !el('notes').classList.contains('hide'))
  scale()
}
if (innerWidth < 1060) el('detail').click()
el('notes').onclick = (e) => {
  if (innerWidth <= 825 && e.target.closest('a')) el('detail').click()
}
el('full').onclick = async () => {
  if (el('stage').requestFullscreen) {
    try {
      await el('stage').requestFullscreen()
      return
    } catch {}
  }
  el('notes').classList.add('hide')
  el('detail').classList.remove('tint')
  scale()
}
el('stage').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen()
}
window.onhashchange = show
window.onkeydown = (e) => {
  if (el('picker').open || e.target.tagName === 'SELECT' || e.metaKey || e.altKey || e.ctrlKey) return
  if (e.key === 'ArrowRight') advance(1)
  if (e.key === 'ArrowLeft') advance(-1)
  if (e.key.toLowerCase() === 'i') openIndex()
}
let resizeFrame = 0
new ResizeObserver(() => {
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(scale)
}).observe(el('stage'))
show()

function clearMark() {
  document.querySelector('.measured')?.classList.remove('measured')
  el('measureInfo')?.remove()
}
window.addEventListener('message', (e) => {
  if (
    e.source !== el('shell').querySelector('iframe')?.contentWindow ||
    e.data?.type !== 'measure' ||
    el('measure').getAttribute('aria-pressed') !== 'true'
  )
    return
  measurement(null)
  const [x, y, w, h] = e.data.values
  el('measureInfo').textContent =
    'x ' + x + ' · y ' + y + ' · ' + w + ' × ' + h + ' pt · Nunito ' + e.data.font + ' / ' + e.data.weight
})
function measurement(t) {
  clearMark()
  let o = document.createElement('div')
  o.id = 'measureInfo'
  if (!t) o.textContent = 'Toca un elemento para consultar medidas, texto y color.'
  else {
    const sc = el('shell').firstChild.getBoundingClientRect(),
      rc = t.getBoundingClientRect(),
      f = current.w / sc.width,
      cs = getComputedStyle(t),
      pt = (n) => Math.round(n * f)
    let fields = [
      'x ' + pt(rc.left - sc.left) + '   y ' + pt(rc.top - sc.top),
      pt(rc.width) + ' × ' + pt(rc.height) + ' pt',
    ]
    const color = (v) =>
      v.startsWith('rgb(')
        ? '#' +
          v
            .match(/\d+/g)
            .map((x) => (+x).toString(16).padStart(2, '0'))
            .join('')
        : v
    if (t.textContent.trim())
      fields.push('Nunito ' + parseFloat(cs.fontSize) + ' / ' + cs.fontWeight + '   ' + color(cs.color))
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)') fields.push('Fondo ' + color(cs.backgroundColor))
    if (parseFloat(cs.borderTopLeftRadius) > 0) fields.push('Radio ' + parseFloat(cs.borderTopLeftRadius))
    if (parseFloat(cs.gap) > 0) fields.push('Separación ' + parseFloat(cs.gap))
    if (parseFloat(cs.paddingTop) || parseFloat(cs.paddingRight))
      fields.push('Margen interior ' + cs.padding.replaceAll('px', ''))
    o.innerHTML = fields.map((v) => '<span>' + v + '</span>').join('')
    t.classList.add('measured')
  }
  el('stage').appendChild(o)
}
el('measure').onclick = () => {
  let on = el('measure').getAttribute('aria-pressed') === 'false'
  el('measure').setAttribute('aria-pressed', String(on))
  el('stage').classList.toggle('measuring', on)
  on ? measurement(null) : clearMark()
}
el('shell').onclick = (e) => {
  if (!el('stage').classList.contains('measuring')) return
  e.stopPropagation()
  let t =
    e.target.closest('.btn,.chip,.tab,.pic,.mark,.bar,.avatar,.toggle,.thumb') ||
    e.target.closest('small,div,h1,h2,h3,b,p,span')
  if (t && t !== el('shell')) measurement(t)
}
