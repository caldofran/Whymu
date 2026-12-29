const main = document.querySelector('main')
const nav = document.querySelector('nav')
const profiles = document.querySelector('dialog')
const players = ['Vega', 'Leo']
let brand = 'taller'
let route = 'models'
let english = false
let guided = false
let large = false
let player = players[0]
let room = null
let door = null

const t = (es, en) => english ? en : es
const drawing = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const avatar = name => `<span class="avatar" aria-hidden="true">${name[0]}</span>`
const toggle = (id, label, active) => `<button id="${id}" aria-pressed="${active}">${label}</button>`

function render(focus) {
  document.documentElement.lang = english ? 'en' : 'es'
  document.body.className = [brand, route, large ? 'large' : '', room ? 'inside' : ''].join(' ')
  const names = { orbita: 'Órbita', anatomy: t('Anatomía', 'Anatomy') }
  const questions = {
    orbita: t('¿Adónde irá la Luna?', 'Where will the Moon go?'),
    anatomy: t('¿Cómo se dobla el brazo?', 'How does the arm bend?'),
  }
  const logo = `<div class="logo" role="img" aria-label="Whymu">${drawing(brand === 'taller' ? 'paper' : 'light')}</div>`
  const back = `<button id="back">${arrow} ${t('Museo', 'Museum')}</button>`
  const title = room ? names[room] : door ? names[door] : t('¿Qué quieres explorar?', 'What do you want to explore?')
  const guide = guided ? `<span class="friend">${drawing('guide')}</span>` : ''
  const model = id => `<span aria-hidden="true" class="model ${id}"></span>`

  function destination(id) {
    const sign = `<span class="sign">${names[id]} ${arrow}</span>`
    if (route === 'hall') {
      return `<div class="path ${id}">
        <button id="walk-${id}" aria-label="${t('Acercarse a', 'Walk to')} ${names[id]}"></button>
        <button id="${id}">${sign}</button>
      </div>`
    }
    const subtitle = route === 'gallery' ? `<span class="question">${questions[id]}</span>` : ''
    return `<button class="${id}" id="${id}">${model(id)}<span class="caption">${sign}${subtitle}</span></button>`
  }

  let scene = Object.keys(names).map(destination).join('')
  if (room) {
    scene = `${model(room)}<strong>${questions[room]}</strong><small>${t('Vista previa de la sala', 'Room preview')}</small>`
  } else if (door) {
    scene = `<button id="${door}" class="${door}"><span class="sign">${t('Entrar', 'Enter')} ${arrow}</span></button>`
  }
  main.innerHTML = `
    <header>
      ${room || door ? back : logo}
      <button id="lang" aria-label="${t('Cambiar a inglés', 'Switch to Spanish')}">${t('EN', 'ES')}</button>
      <button id="profile" aria-haspopup="dialog" aria-label="${t('Cambiar perfil', 'Switch profile')} · ${player}">
        ${avatar(player)}${player}<span aria-hidden="true">⌄</span>
      </button>
    </header>
    <h1>${guide}${title}</h1>
    <div class="scene ${door ? 'near ' + door : ''}">${scene}</div>`
  nav.setAttribute('aria-label', t('Comparar propuestas', 'Compare concepts'))
  nav.innerHTML = `
    <div>
      ${toggle('taller', '<img src="taller.svg" alt="">Taller', brand === 'taller')}
      ${toggle('lumen', '<img src="lumen.svg" alt="">Lumen', brand === 'lumen')}
    </div>
    <div>
      ${toggle('hall', t('Paseo', 'Walk'), route === 'hall')}
      ${toggle('models', t('Dioramas', 'Dioramas'), route === 'models')}
      ${toggle('gallery', t('Galería', 'Gallery'), route === 'gallery')}
    </div>
    <div>
      ${toggle('guided', t('Guía', 'Guide'), guided)}
      ${toggle('large', 'Aa+', large)}
    </div>`
  document.querySelector('#large').setAttribute('aria-label', t('Texto grande', 'Large text'))
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true })
}

function chooseProfile() {
  profiles.innerHTML = `<h2 id="who">${t('¿Quién explora?', 'Who’s exploring?')}</h2>
    ${players.map(name => toggle(name, avatar(name) + name, name === player)).join('')}
    <button id="close">${t('Cancelar', 'Cancel')}</button>`
  profiles.showModal()
}

document.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  const id = button.id
  let focus = id
  if (id === 'profile') return chooseProfile()
  if (profiles.open) {
    profiles.close()
    if (id === 'close') return
    player = id
    focus = 'profile'
  } else if (id === 'lang') english = !english
  else if (id === 'large') large = !large
  else if (id === 'guided') guided = !guided
  else if (id === 'taller' || id === 'lumen') brand = id
  else if (id === 'back') {
    focus = room || 'walk-' + door
    room = door = null
  } else if (id.startsWith('walk-')) {
    door = id.slice(5)
    focus = door
  } else if (id === 'orbita' || id === 'anatomy') {
    room = id
    door = null
    focus = 'back'
  } else {
    route = id
    room = door = null
  }
  render(focus)
})

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !profiles.open) document.querySelector('#back')?.click()
})
render()
