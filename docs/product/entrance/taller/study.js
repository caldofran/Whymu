import * as T from 'three'
import { orrery, elbow } from './dioramas.js'

const get = id => document.getElementById(id)
const slots = { logo: '.brand', icon: '.icon', guide: '.friend' }
const sets = [...document.querySelectorAll('[data-set]')]

function choose(part, name) {
  get(part).value = name
  const el = document.querySelector(slots[part])
  el.className = slots[part].slice(1) + ' ' + name
  el.hidden = !name
}
for (const part of Object.keys(slots)) {
  const select = get(part)
  for (const {dataset:{set}} of sets) select.add(new Option(set[0].toUpperCase()+set.slice(1), set))
  if (part === 'guide') {
    const off = new Option('Sin guía', '')
    off.dataset.en = 'No guide'
    select.add(off)
  }
  select.onchange = () => choose(part, select.value)
  choose(part, 'pliegue')
}

function showFamilies(show) {
  get('families').hidden = !show
  get('exhibits').hidden = show
  get('compare').setAttribute('aria-pressed', show)
  get('scene').setAttribute('aria-pressed', !show)
  window.scrollTo(0,0)
}
get('compare').onclick = () => showFamilies(true)
get('scene').onclick = () => showFamilies(false)
for (const button of sets) {
  button.onclick = () => {
    for (const part of Object.keys(slots)) choose(part, button.dataset.set)
    showFamilies(false)
    get('scene').focus()
  }
}
get('lang').onclick = () => {
  const en = document.documentElement.lang === 'es'
  document.documentElement.lang = en ? 'en' : 'es'
  get('lang').lang = en ? 'es' : 'en'
  for (const el of document.querySelectorAll('[data-en]')) {
    el.dataset.es ??= el.textContent
    el.textContent = en ? el.dataset.en : el.dataset.es
  }
  for (const canvas of document.querySelectorAll('canvas')) {
    canvas.setAttribute('aria-label', (en ? 'Rotate ' : 'Girar ') + canvas.nextElementSibling.textContent)
  }
}

function display(id, {model, pose}) {
  const canvas = get(id).querySelector('canvas')
  const slider = get(id).querySelector('input')
  const renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3,3,3,-3,.1,80)
  const key = new T.DirectionalLight(0xfff4dd, 2.4)
  key.position.set(-4,9,6)
  key.castShadow = true
  Object.assign(key.shadow.camera, {left:-4,right:4,top:6,bottom:-3,near:.1,far:24})
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias = .018
  key.shadow.bias = -.00025
  key.shadow.radius = 5
  const rim = new T.DirectionalLight(0xffe6bd, 2.1)
  rim.position.set(3,5,-4)
  model.traverse(part => {
    if (part.isMesh) part.castShadow = part.receiveShadow = true
  })
  const floor = new T.Mesh(new T.PlaneGeometry(24,24), new T.ShadowMaterial({opacity:.07, color:0x673100}))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  const shade = document.createElement('canvas')
  shade.height = shade.width = 256
  const ctx = shade.getContext('2d')
  const fade = ctx.createRadialGradient(128,128,0,128,128,128)
  fade.addColorStop(0, '#59200090')
  fade.addColorStop(.65, '#7b431e50')
  fade.addColorStop(1, '#7b431e00')
  ctx.fillStyle = fade
  ctx.fillRect(0,0,256,256)
  const contact = new T.Mesh(new T.PlaneGeometry(5.4,5.4),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true, depthWrite:false}))
  contact.rotation.x = -Math.PI/2
  contact.position.y = .001
  scene.add(model, contact, floor, key, rim, new T.HemisphereLight(0xfffaff,0xffddb5,1.36))

  const home = id === 'orbit' ? -.1 : -.28
  let yaw = home, tilt = .24, pending = false
  function render() {
    pending = false
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) return
    const aspect = width / height
    const h = Math.max(2.84 + Math.max(0, tilt - .36) * 1.25, 2.72 / aspect)
    Object.assign(camera, {left: -h*aspect, right: h*aspect, top:h, bottom:-h})
    camera.updateProjectionMatrix()
    camera.position.set(0,2.03 + 14*Math.sin(tilt),14*Math.cos(tilt))
    camera.lookAt(0,2.03,0)
    model.rotation.y = yaw
    pose(slider.valueAsNumber / 100)
    renderer.render(scene, camera)
  }
  function update(dx=0, dy=0) {
    yaw += dx
    tilt = T.MathUtils.clamp(tilt+dy,.06,.95)
    if (!pending) requestAnimationFrame(render)
    pending = true
  }
  new ResizeObserver(() => {
    if (!canvas.clientWidth) return
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    update()
  }).observe(canvas)
  let drag
  canvas.onpointerdown = event => {
    if (!event.isPrimary) return
    canvas.setPointerCapture(event.pointerId)
    drag = event
  }
  canvas.onlostpointercapture = () => { drag = null }
  canvas.onpointermove = event => {
    if (!drag || drag.pointerId !== event.pointerId) return
    update((event.clientX-drag.clientX)*.013,(event.clientY-drag.clientY)*.007)
    drag = event
  }
  const arrows = { ArrowLeft:[-.3,0], ArrowRight:[.3,0], ArrowUp:[0,.12], ArrowDown:[0,-.12] }
  canvas.onkeydown = event => {
    if (!arrows[event.key]) return
    event.preventDefault()
    update(...arrows[event.key])
  }
  slider.oninput = () => update()
  return {
    update,
    reset() {
      slider.value = slider.defaultValue
      yaw = home
      tilt = .24
      update()
    },
  }
}

if (document.createElement('canvas').getContext('webgl2')) {
  const models = [display('orbit', orrery()), display('arm', elbow())]
  get('left').onclick = () => models.forEach(item => item.update(-Math.PI/6))
  get('right').onclick = () => models.forEach(item => item.update(Math.PI/6))
  get('reset').onclick = () => models.forEach(item => item.reset())
} else {
  get('fallback').hidden = false
  for (const el of document.querySelectorAll('.models,.tools,.hint')) el.hidden = true
  showFamilies(true)
}
