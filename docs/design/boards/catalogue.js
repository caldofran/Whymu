const host = document.getElementById('viewer')
const styled = `<style>body{background:#11141b;color:#f6f8ff;color-scheme:dark;font:700 16px/1.35 Nunito,sans-serif}.wrapCatalog{max-width:1400px;margin:auto;padding:35px clamp(18px,4vw,70px) 55px}.wrapCatalog h1{font-size:clamp(28px,4vw,48px);font-weight:920;line-height:1.13;margin:0 0 15px;letter-spacing:-1px}.wrapCatalog h2{font-size:25px;margin:0;letter-spacing:-.4px}.wrapCatalog p{color:#b5c2d7;font-weight:650;font-size:17px;margin:4px 0}.catHeader{display:flex;align-items:center;gap:12px;margin-bottom:26px;font-size:19px;font-weight:900;color:#68e4d3}.filters{display:flex;gap:12px;flex-wrap:wrap;margin:27px 0 20px;align-items:center}.filters>*{font-size:17px;color:#fff;min-height:50px;border-radius:17px;border:1px solid #39475c;background:#1b222e;padding:12px 16px;min-width:0;max-width:100%}.filters input{flex:2 1 270px}.filters select{flex:1 1 160px}.filters button{display:flex;align-items:center;gap:9px;color:#68e4d3}.wrapCatalog a{color:#68e4d3;text-decoration:none}.catGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:18px;align-items:start}.catGrid article{background:#1b212c;border:1px solid #364357;border-radius:25px;padding:22px;overflow:hidden}.catGrid article:has(details[open]){border-color:#68e4d3}.catname{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}.catname .pic{max-width:40%;flex-shrink:0}.catname small{font-size:15px;color:#b5c2d7}.catGrid details{border-top:1px solid #354050}.catGrid summary{display:flex;align-items:center;font-size:18px;min-height:54px;padding:9px 0;gap:10px;cursor:pointer;list-style:none}.catGrid summary::-webkit-details-marker{display:none}.catGrid summary:hover,.catGrid details[open] summary{color:#68e4d3}.catGrid summary i{font-style:normal;color:#b5c2d7;font-size:14px;margin-left:auto;white-space:nowrap}.catGrid details[open] summary .icon{transform:rotate(90deg)}.catGrid ol{padding:9px 12px 9px 38px;margin:0 0 12px;color:#b5c2d7;background:#121924;border-radius:16px}.catGrid li{padding:7px 0;font-size:16px}.catGrid li.matched{color:#74ebdc}.catGrid li span{display:block;color:#a6bad7;font-size:14px}.wrapCatalog #counts{display:block;margin:20px 0;color:#83e5d6;font-size:18px}.wrapCatalog *:focus-visible{outline:3px solid #6be6d6;outline-offset:3px}.wrapCatalog footer{margin-top:24px}.wrapCatalog .catname svg{max-width:100%;height:100%}</style>`
const formats = {
  model: 'Modelo',
  photos: 'Comparar fotos',
  evidence: 'Evidencia',
  choice: 'Pregunta',
  locate: 'Localizar',
  order: 'Ordenar',
  crop: 'Reconocer un detalle',
  event: 'Evento',
  observe: 'Observar',
  compare: 'Comparar',
  number: 'Problema numérico',
  graph: 'Leer datos',
  classify: 'Clasificar',
  predict: 'Predecir',
  capture: 'Capturar vistas',
}
host.outerHTML =
  styled +
  `<main class="wrapCatalog"><a class="catHeader" href="index.html">${pic('bird', 50, 40)}Volver a Laboratorio</a><h1>Mapa del catálogo</h1><p>Abre una misión para revisar su longitud y los tipos de actividad. Esta es una herramienta para el equipo de diseño.</p><div class="filters"><input aria-label="Buscar" id="term" type="search" placeholder="Busca un tema o una misión"><select id="theme" aria-label="Tema"><option value="">Todos los temas</option>${catalog.map((o) => '<option value="' + o.id + '">' + o.title + '</option>').join('')}</select><select id="type" aria-label="Formato"><option value="">Todas las actividades</option>${Object.entries(
    formats,
  )
    .map(([v, s]) => '<option value="' + v + '">' + s + '</option>')
    .join(
      '',
    )}</select><button id="clear">${ico('X', 19)} Limpiar</button></div><strong id="counts" aria-live="polite"></strong><section class="catGrid"></section><footer><p>Datos de prueba. Los títulos de reto y la distribución de los formatos son ilustrativos. Las plazas permiten medir el volumen de la interfaz y no equivalen a lecciones publicadas.</p></footer></main>`
const term = document.querySelector('#term'),
  theme = document.querySelector('#theme'),
  type = document.querySelector('#type')
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
function draw() {
  let a = 0,
    m = 0,
    n = 0
  let html = catalog
    .map((t) => {
      if (theme.value && t.id !== theme.value) return ''
      let items = t.missions.filter(
        (o) =>
          norm(t.title + ' ' + o.name + ' ' + o.challenges.map((q) => q.title).join(' ')).includes(
            norm(term.value),
          ) &&
          (!type.value || o.challenges.some((q) => q.format === type.value)),
      )
      if (!items.length) return ''
      a++
      m += items.length
      return `<article><div class="catname"><div><h2>${t.title}</h2><small>${items.length === 1 ? '1 misión' : items.length + ' misiones'}</small></div>${pic(t.id, 134, 91)}</div>${items
        .map((o) => {
          n += o.challenges.filter((q) => !type.value || q.format === type.value).length
          return (
            '<details><summary>' +
            o.name +
            '<i>' +
            o.challenges.length +
            ' retos</i>' +
            ico('ChevronRight', 18) +
            '</summary><ol>' +
            o.challenges
              .map(
                (q) =>
                  '<li class="' +
                  (q.format === type.value ? 'matched' : '') +
                  '">' +
                  q.title +
                  '<span>' +
                  formats[q.format] +
                  '</span></li>',
              )
              .join('') +
            '</ol></details>'
          )
        })
        .join('')}</article>`
    })
    .join('')
  document.querySelector('.catGrid').innerHTML =
    html || '<p>Sin coincidencias. Cambia la búsqueda o limpia los filtros.</p>'
  document.getElementById('counts').textContent =
    (a === 1 ? '1 tema' : a + ' temas') +
    '   ·   ' +
    (m === 1 ? '1 misión' : m + ' misiones') +
    '   ·   ' +
    (n === 1 ? '1 plaza' : n + ' plazas') +
    (type.value ? ' de este tipo' : ' para retos')
}
term.oninput = theme.onchange = type.onchange = draw
document.getElementById('clear').onclick = () => {
  term.value = theme.value = type.value = ''
  draw()
  term.focus()
}
draw()
