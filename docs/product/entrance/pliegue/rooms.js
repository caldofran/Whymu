import * as T from 'three'
import { makeWorld } from '../../../../src/worlds.ts'
import { orrery, elbow } from '../taller/dioramas.js'
import { createGuide } from './guide.js'

const $ = selector => document.querySelector(selector)
const canvas = $('figure canvas')
const slider = $('#control')
const ctx = canvas.getContext('webgl2', {alpha:true, antialias:true})
const renderer = ctx && new T.WebGLRenderer({canvas, context:ctx, alpha:true})
renderer?.setPixelRatio(Math.min(devicePixelRatio, 2))

const camera = new T.OrthographicCamera(-1,1,1,-1,.1,80)
const gallery = new T.Scene()
const space = new T.Scene()
const lamp = new T.DirectionalLight(0xfffaf3,3.8)
const key = new T.DirectionalLight(0xfff4dd,2.4)
key.position.set(-4,9,6)
gallery.add(key, new T.HemisphereLight(0xfffaff,0xffddb5,1.56))
space.add(lamp, new T.AmbientLight(0xa6caff,.16))
const toys = {orbit: orrery(), arm: elbow()}
gallery.add(toys.orbit.model,toys.arm.model)

const earth = makeWorld('Earth',true)
const moon = makeWorld('Moon',true)
earth.root.position.set(-.53,-.13,0)
moon.root.position.set(1.05,.53,0)
moon.root.scale.setScalar(.32)
space.add(earth.root, moon.root)
const stars = new T.BufferGeometry()
const coords = Array.from({length:1100}, (_,i) => [
  9 * Math.sin(i*179) * Math.cos(i*.47), 5 * Math.cos(i*29), -4,
])
stars.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3))
space.add(new T.Points(stars,new T.PointsMaterial({color:0xb8ceff, size:1.55, transparent:true, opacity:.64})))

// Render the two entrance pieces once. The entire object is a native button.
function previewDoors() {
  if (!renderer) {
    document.body.classList.add('flat')
    return
  }
  renderer.setSize(520,520,false)
  camera.position.set(0,5.5,14)
  camera.lookAt(0,2.03,0)
  Object.assign(camera, {left:-2.76,right:2.76,top:2.76,bottom:-2.76})
  camera.updateProjectionMatrix()
  for (const id of Object.keys(toys)) {
    const target = $('#'+id+' canvas')
    target.width = canvas.width
    target.height = canvas.height
    for (const other of Object.keys(toys)) toys[other].model.visible = other === id
    toys[id].pose(id === 'orbit' ? 0 : .25)
    toys[id].model.rotation.y = id === 'orbit' ? -.1 : -.28
    renderer.render(gallery,camera)
    target.getContext('2d').drawImage(canvas,0,0)
  }
}
previewDoors()
const guide = createGuide($('#pliegue'),$('#studio'),$('#perch'))
let guiding = Boolean(guide), player = 'Vega'
let room = null, toy = false, english = false
const t = (es,en) => english ? en : es
const defaults = {light:30,zoom:0,bend:25}
const visitors = new Map()
function visit() {
  if (!visitors.has(player)) visitors.set(player,{
    settings:{...defaults}, angle:{orbit:[-.28,-.1],arm:[0,-.28]}, discoveries:new Set(),
  })
  return visitors.get(player)
}
const experiment = () => room === 'orbit' ? 'light' : toy ? 'bend' : 'zoom'
const drawing = () => room === 'arm' && !toy
const index = () => Number(toy)

// These thresholds describe visible changes in the prototype, not a score.
const observations = {
  light: {
    at:65, clip:'Light',
    text:()=>t('¡La luz cambió de lado! ¿Y la sombra?', 'The light switched sides! What about the shadow?'),
  },
  zoom: {
    at:50, clip:'Inspect',
    text:()=>t('¡El codo de cerca! Prueba a doblarlo en Maqueta.', 'A close-up of the elbow! Try bending it in Diorama.'),
  },
  bend: {
    at:70, clip:'Bend',
    text:()=>t('¿Qué parte del brazo gira alrededor del remache?', 'Which part of the arm turns around the pin?'),
  },
}

function feedback(animate=false) {
  const id = experiment()
  const found = visit().discoveries.has(id)
  $('#observation').textContent = found ? observations[id].text() : ''
  $('#replay').hidden = !found || !guiding
  $('#replay').textContent = t('↻ Repetir gesto','↻ Replay gesture')
  if (animate && found) guide?.react(observations[id].clip)
}

$('#replay').onclick = () => guide?.react(observations[experiment()].clip)

function render() {
  if (!room) return
  const {settings,angle} = visit()
  const amount = settings[experiment()] / 100
  if (drawing()) {
    $('img').style.transform = 'scale('+(1+amount*1.35)+')'
    return
  }
  if (!renderer) return
  if (!canvas.clientWidth) return
  const aspect = canvas.clientWidth / canvas.clientHeight
  const h = toy ? Math.max(3.12,2.88/aspect) : Math.max(1.56,1.77/aspect)
  Object.assign(camera, {left:-h*aspect,right:h*aspect,top:h,bottom:-h})
  camera.updateProjectionMatrix()
  const phase = (settings.light / 100 - .5) * 5
  lamp.position.set(Math.sin(phase),.35,Math.cos(phase))
  if (toy) {
    camera.position.set(0,5.5,14)
    camera.lookAt(0,2.08,0)
    for (const id of Object.keys(toys)) toys[id].model.visible = room === id
    if (room === 'orbit') key.position.copy(lamp.position)
    else key.position.set(-4,9,6)
    toys[room].pose(room === 'orbit' ? 0 : amount)
    toys[room].model.rotation.y = angle[room][1]
    renderer.render(gallery,camera)
  } else {
    camera.position.set(0,0,14)
    camera.lookAt(0,0,0)
    earth.update(angle.orbit[0],0)
    moon.update(angle.orbit[0] - 1.57,0)
    renderer.render(space,camera)
  }
}

function show() {
  const orbit = room === 'orbit'
  document.documentElement.lang = english ? 'en' : 'es'
  document.body.classList.toggle('anatomy', room === 'arm')
  $('#lobby').hidden = Boolean(room)
  $('main').hidden = !room
  $('#back').hidden = !room
  $('.brand').hidden = Boolean(room)
  $('#back').textContent = t('← Museo','← Museum')
  $('#question').textContent = t('¿Qué quieres explorar?', 'What do you want to explore?')
  $('#profile').textContent = player
  $('#profile').setAttribute('aria-label',t('Cambiar perfil','Switch explorer')+' · '+player)
  $('#who').textContent = t('¿Quién explora?', 'Who’s exploring?')
  $('#fiction').textContent = t('Perfiles de prueba. Se borran al recargar.', 'Sample profiles. Reloading clears them.')
  document.querySelectorAll('[data-player]').forEach(item=>{
    item.setAttribute('aria-pressed',String(item.dataset.player === player))
  })
  $('#guide').hidden = !guide
  $('#guide').textContent = t('Guía','Guide')
  $('#guide').setAttribute('aria-pressed',String(guiding))
  $('#pliegue').hidden = !guiding
  $('#perch').hidden = !guiding
  $('#pliegue').setAttribute('aria-label',t('Conoce a Pliegue','Meet Pliegue'))
  $('#look').textContent = t('Mirar','Look')
  $('#wave').textContent = t('Saludar','Wave')
  $('#hop').textContent = t('Saltar','Hop')
  $('#paper').textContent = t('Papel y vuelta','Paper and back')
  $('#birdPose').textContent = t('Pájaro','Bird')
  $('#pagePose').textContent = t('Hoja','Sheet')
  $('#fold').setAttribute('aria-label',t('Desplegar el papel','Unfold the paper'))
  document.querySelectorAll('.close').forEach(el=>{ el.textContent = t('Cerrar','Close') })
  guide?.show(guiding,Boolean(room))
  $('#lang').textContent = t('EN','ES')
  $('#lang').setAttribute('aria-label', t('Cambiar a inglés','Switch to Spanish'))
  $('#arm span').textContent = t('Anatomía','Anatomy')
  $('summary').textContent = t('Créditos','Credits')
  $('#maps').textContent = t('Tierra, nubes y Luna. Color y luz adaptados.', 'Earth, cloud and Moon maps. Adjusted color and lighting.')
  $('#art').textContent = t('Bocetos e ilustraciones generados con OpenAI. Pliegue y maquetas 3D de Whymu en Three.js.',
    'Concept art and illustrations generated with OpenAI. Whymu’s 3D guide and dioramas built with Three.js.')
  if (!room) return
  $('#toy').setAttribute('aria-pressed',String(toy))
  $('#lab').setAttribute('aria-pressed',String(!toy))
  $('#lab').textContent = t('Explorar','Explore')
  $('#toy').textContent = t('Maqueta','Diorama')
  $('#experiment').textContent = orbit ? t('¿Qué cambia al mover la luz?', 'What changes when you move the light?')
    : t('¿Dónde se dobla el brazo?', 'Where does the arm bend?')
  const label = orbit ? t('Mueve la luz','Move the light')
    : toy ? t('Dobla el brazo','Bend the arm') : t('Amplía la imagen','Zoom in')
  $('label').textContent = label
  $('#less').setAttribute('aria-label',label + t(' · menos',' · less'))
  $('#more').setAttribute('aria-label',label + t(' · más',' · more'))
  $('#reset').textContent = t('↺  Restablecer','↺  Reset')
  $('#hint b').textContent = $('#tip').hidden ? t('Dame una pista','Give me a hint') : t('Ocultar pista','Hide hint')
  $('#tip').textContent = orbit ? t('Mueve la luz hacia la derecha. Mira la Tierra y la Luna.', 'Move the light to the right. Watch Earth and the Moon.')
    : toy ? t('Dobla el brazo con el botón +. Fíjate en el remache.', 'Use + to bend the arm. Watch the pin.')
      : t('Amplía la imagen hasta ver el codo de cerca.', 'Zoom in for a closer look at the elbow.')
  $('#hint').setAttribute('aria-expanded',String(!$('#tip').hidden))
  feedback()
  slider.value = visit().settings[experiment()]
  $('figure').className = toy ? 'wood' : orbit ? 'space' : ''
  $('img').hidden = !drawing()
  $('img').alt = t('Ilustración conceptual de un brazo flexionado','Concept illustration of a bent arm')
  canvas.hidden = drawing()
  canvas.setAttribute('aria-label',toy ? t('Girar maqueta con las flechas','Rotate diorama with arrow keys')
    : t('Girar los globos con las flechas','Turn the globes with arrow keys'))
  $('strong').textContent = toy ? t('Maqueta 3D','3D diorama') : orbit ? t('Modelo 3D','3D model') : t('Ilustración','Illustration')
  $('figcaption').textContent = toy ? t('Papel y madera · Sin escala','Paper and wood · Not to scale')
    : orbit ? t('Luz simulada · Tamaños y distancia sin escala','Simulated light · Sizes and distance not to scale')
      : t('Boceto visual · Sin revisión anatómica','Visual draft · Pending anatomy review')
  if (!ctx && !drawing()) {
    $('figcaption').textContent = t('La vista 3D necesita WebGL 2','The 3D view requires WebGL 2')
  }
  $('.tools').hidden = !ctx && !drawing()
  render()
}

for (const id of ['orbit','arm']) $('#'+id).onclick = () => {
  room = id
  toy = false
  $('#tip').hidden = true
  show()
  $('#back').focus()
}
$('#back').onclick = () => {
  const opener = $('#'+room)
  room = null
  show()
  opener.focus()
}
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape' && room && !$('dialog[open]')) $('#back').click()
})
$('#profile').onclick = () => $('#explorers').showModal()
for (const el of document.querySelectorAll('.close')) el.onclick = () => el.closest('dialog').close()
for (const el of document.querySelectorAll('[data-player]')) el.onclick = () => {
  player = el.dataset.player
  $('#explorers').close()
  $('#tip').hidden = true
  guide?.react(null)
  show()
}
$('#guide').onclick = () => { guiding=!guiding; show() }
function chooseView(next) {
  if (next === toy) return
  if (room === 'arm') guide?.react(null)
  $('#tip').hidden = true
  toy = next
  show()
}
$('#toy').onclick = () => chooseView(true)
$('#lab').onclick = () => chooseView(false)
$('#lang').onclick = () => { english=!english; show() }
$('#hint').onclick = () => { $('#tip').hidden = !$('#tip').hidden; show() }
$('#reset').onclick = () => {
  const {settings,angle} = visit()
  settings[experiment()] = defaults[experiment()]
  visit().discoveries.delete(experiment())
  guide?.react(null)
  angle[room][index()] = toy ? (room === 'orbit' ? -.1 : -.28) : -.28
  show()
}
slider.oninput = () => {
  const {settings,discoveries} = visit()
  const id = experiment()
  settings[id] = slider.valueAsNumber
  render()
  if (settings[id] >= observations[id].at && !discoveries.has(id)) {
    discoveries.add(id)
    $('#tip').hidden = true
    $('#hint').setAttribute('aria-expanded','false')
    $('#hint b').textContent = t('Dame una pista','Give me a hint')
    feedback(true)
  }
}
$('#less').onclick = () => { slider.stepDown(10); slider.oninput() }
$('#more').onclick = () => { slider.stepUp(10); slider.oninput() }
function spin(dx) {
  visit().angle[room][index()] += dx
  render()
}
let lastX
canvas.onpointerdown = e => {
  if (!e.isPrimary) return
  canvas.setPointerCapture(e.pointerId)
  lastX = e.clientX
}
canvas.onpointermove = e => {
  if (!canvas.hasPointerCapture(e.pointerId)) return
  spin((e.clientX-lastX) * .012)
  lastX = e.clientX
}
canvas.onkeydown = e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    spin(e.key === 'ArrowLeft' ? -.25 : .25)
  }
}
new ResizeObserver(() => {
  if (canvas.clientWidth) {
    renderer?.setSize(canvas.clientWidth,canvas.clientHeight,false)
    render()
  }
}).observe(canvas)
T.DefaultLoadingManager.onLoad = render
show()
