import * as T from 'three'
import { flatTime, pliegue } from './bird.js'

const poses = {Curious:1, Wave:.73, Hop:.54, Paper:3, Light:1.55, Bend:1, Inspect:.88}

export function createGuide(button, studio, perch) {
  const view = button.querySelector('canvas')
  const gl = view.getContext('webgl2', {alpha:true,antialias:true})
  if (!gl) return null
  const renderer = new T.WebGLRenderer({canvas:view,context:gl,alpha:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-2,2,2,-2,.1,80)
  camera.position.set(0,3.2,12)
  camera.lookAt(0,1.59,0)
  const {model,clips,mixer} = pliegue()
  const light = new T.DirectionalLight(0xfff7f0,2.25)
  light.position.set(-4,7,5)
  scene.add(model,light,new T.HemisphereLight(0xfffaff,0xffddb5,1.58))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const slider = studio.querySelector('#fold')
  const stage = studio.querySelector('.stage')
  let location = null, frame, timeout, current = 'Wave'

  function stop() {
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
  }
  function draw() {
    renderer.render(scene,camera)
  }
  function select(name) {
    stop()
    current = name
    const clip = T.AnimationClip.findByName(clips,name)
    mixer.stopAllAction()
    mixer.clipAction(clip).reset().play()
    slider.value = 0
    return clip
  }
  function pose(seconds) {
    mixer.setTime(seconds)
    draw()
  }
  function play(name) {
    if (!location || document.hidden) return
    const clip = select(name)
    if (reduced.matches) {
      if (name === 'Paper') slider.value = 100
      pose(poses[name])
      return
    }
    const start = performance.now()
    function step(now) {
      const elapsed = T.MathUtils.clamp((now-start)/1000,0,clip.duration)
      if (name === 'Paper') {
        slider.value = 100*Math.min(1,Math.min(elapsed,clip.duration-elapsed)/flatTime)
      }
      pose(elapsed)
      if (elapsed < clip.duration) frame = requestAnimationFrame(step)
      else if (location === button) timeout = setTimeout(()=>play('Curious'),10000)
    }
    frame = requestAnimationFrame(step)
  }
  function scrub(value) {
    select('Paper')
    slider.value = value
    pose(value*flatTime/100)
  }
  slider.oninput = () => scrub(slider.valueAsNumber)
  studio.querySelector('#birdPose').onclick = () => scrub(0)
  studio.querySelector('#pagePose').onclick = () => scrub(100)
  function resize() {
    const size = Math.round(view.clientWidth*Math.min(devicePixelRatio,2))
    if (size && location) {
      renderer.setSize(size,size,false)
      draw()
    }
  }
  new ResizeObserver(resize).observe(view)

  // Reuse a single canvas. In a room Pliegue stays still until a discovery.
  function move(target) {
    if (location === target) return
    stop()
    location = target
    if (!location) return
    location.append(view)
    model.rotation.y = .32
    resize()
    if (target === perch) {
      select('Curious')
      pose(0)
    } else play(target === button ? 'Wave' : 'Paper')
  }
  button.onclick = () => {
    studio.showModal()
    move(stage)
  }
  studio.onclose = () => {
    move(button)
    button.focus()
  }
  for (const item of studio.querySelectorAll('[data-clip]')) {
    item.onclick = () => play(item.dataset.clip)
  }
  let lastX
  view.onpointerdown = event => {
    if (!studio.open || !event.isPrimary) return
    view.setPointerCapture(event.pointerId)
    lastX = event.clientX
  }
  view.onpointermove = event => {
    if (!view.hasPointerCapture(event.pointerId)) return
    model.rotation.y += (event.clientX-lastX)*.013
    lastX = event.clientX
    draw()
  }
  studio.onkeydown = event => {
    if (event.target === slider || !['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    model.rotation.y += event.key === 'ArrowLeft' ? -.3 : .3
    draw()
  }
  reduced.onchange = () => play(current)
  document.addEventListener('visibilitychange',()=>{
    stop()
    if (!document.hidden && location === button) play('Curious')
  })
  return {
    show(visible,inRoom) { move(visible ? (inRoom ? perch : button) : null) },
    react(name) {
      if (location !== perch) return
      if (name) play(name)
      else {
        select('Curious')
        pose(0)
      }
    },
  }
}
