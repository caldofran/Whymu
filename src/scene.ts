import * as T from 'three'
import { events, positions, orbit, spin, planets, moons, parent, type Id } from './astro'
import { stationScene, type StationView } from './stationScene'
import { education } from './education'
import { makeWorld } from './worlds'

const radii: Record<Id, number> = {
  Sun: 73,
  Mercury: 15,
  Venus: 25,
  Earth: 29,
  Mars: 20,
  Jupiter: 62,
  Saturn: 50,
  Uranus: 31,
  Neptune: 30,
  Pluto: 10,
  Moon: 8,
  Io: 7,
  Europa: 7,
  Ganymede: 10,
  Callisto: 9,
}
const route: Record<Id, number> = {
  Sun: 0,
  Mercury: 146,
  Venus: 224,
  Earth: 305,
  Mars: 385,
  Jupiter: 528,
  Saturn: 648,
  Uranus: 751,
  Neptune: 855,
  Pluto: 966,
  Moon: 65,
  Io: 87,
  Europa: 120,
  Ganymede: 158,
  Callisto: 200,
}
const au: Record<Id, number> = {
  Sun: 0,
  Mercury: 0.387,
  Venus: 0.723,
  Earth: 1,
  Mars: 1.524,
  Jupiter: 5.203,
  Saturn: 9.537,
  Uranus: 19.19,
  Neptune: 30.07,
  Pluto: 39.48,
  Moon: 0.00257,
  Io: 0.00282,
  Europa: 0.00449,
  Ganymede: 0.00716,
  Callisto: 0.01259,
}
const ids: Id[] = ['Sun', ...planets, ...moons]
export const settings = { labels: true, paths: true, rocks: true, real: false }
type SkyEvent = (typeof events)[number]
const eventBodies: Record<SkyEvent['kind'], Id[]> = {
  conjunction: ['Earth', 'Jupiter', 'Saturn'],
  transit: ['Sun', 'Mercury', 'Earth'],
  solar: ['Sun', 'Moon', 'Earth'],
  lunar: ['Sun', 'Earth', 'Moon'],
}
const limit = T.MathUtils.clamp
const V = T.Vector3

function sunlight() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const halo = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [offset, color] of [
    [0, '#ffe050cc'],
    [0.24, '#ff912a88'],
    [0.33, '#ff701636'],
    [0.55, '#ff551314'],
    [1, '#ff531100'],
  ] as const)
    halo.addColorStop(offset, color)
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, 256, 256)
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false }),
  )
  sprite.scale.set(8, 8, 1)
  return sprite
}

function asteroidBelt() {
  const geometry = new T.BufferGeometry()
  const vertices = [],
    colors = []
  for (let i = 0; i < 6200; i++) {
    const a = Math.random() * Math.PI * 2
    const radius = 454 + (Math.random() + Math.random() - 1) * 40
    vertices.push(Math.cos(a) * radius, (Math.random() - 0.5) * 17, Math.sin(a) * radius)
    const v = 0.12 + Math.random() ** 3 * 0.78
    colors.push(v, v * 0.88, v * 0.8)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return new T.Points(
    geometry,
    new T.PointsMaterial({
      vertexColors: true,
      transparent: true,
      size: 1.35,
      opacity: 0.66,
      depthWrite: false,
    }),
  )
}

export function startScene(select: (id: Id) => void, exit: () => void, inspectStation: () => void) {
  let { info } = education('es')
  const canvas = document.querySelector('canvas')!
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!context) {
    const note = document.createElement('p')
    note.id = 'unsupported'
    note.textContent =
      'Para ver el mapa en 3D necesitas WebGL 2. Prueba con un navegador actualizado. Mientras tanto, puedes explorar las fichas de Astros y jugar a Misiones.'
    canvas.replaceWith(note)
    document.getElementById('zoom')!.hidden = true
    const skip = () => {}
    return {
      localize: (_lang: 'es' | 'en', message: string) => {
        note.textContent = message
      },
      station: skip,
      draw: skip,
      focus: skip,
      magnify: skip,
      reset: skip,
      rotate: skip,
      overhead: skip,
      align: skip,
    }
  }
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30000)
  scene.add(camera)
  const key = new T.DirectionalLight(0xffffff, 2.45)
  key.position.set(-5, 5, 4)
  camera.add(key, key.target)
  scene.add(new T.AmbientLight(0xffffff, 0.47))
  const belt = asteroidBelt()
  scene.add(belt)
  const bodies = ids.map((id) => {
    const model = makeWorld(id)
    if (id === 'Sun') model.root.add(sunlight())
    const path = new T.Line(
      new T.BufferGeometry(),
      new T.LineBasicMaterial({ transparent: true, opacity: 0.48, color: 0x9ca5d7, depthWrite: false }),
    )
    // Orbit guides stay behind solid surfaces, even where projected paths cross.
    path.material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n gl_Position.z = gl_Position.w * 0.999;',
      )
    }
    const label = document.createElement('button')
    label.className = 'label'
    label.style.setProperty('--color', info[id].color)
    label.textContent = info[id].name
    label.onclick = () => select(id)
    document.querySelector('#labels')!.append(label)
    scene.add(model.root, path)
    return { id, model, path, label, point: new V(), size: 0, spinTime: Infinity, angle: 0 }
  })
  let width = 0,
    height = 0,
    zoom = 1,
    goal = 1,
    yaw = 0,
    pitch = 0,
    panX = 0,
    panY = 0
  let focused: Id | null = null
  let trackingStation = false
  let station: ReturnType<typeof stationScene> | undefined
  let overhead = false
  let event: SkyEvent | null = null
  const guide = new T.Line(
    new T.BufferGeometry().setFromPoints([new V(), new V()]),
    new T.LineDashedMaterial({
      color: 0xffe6a2,
      dashSize: 6,
      gapSize: 4,
      transparent: true,
      opacity: 0.75,
    }),
  )
  const distances = new T.Float32BufferAttribute([0, 0], 1)
  guide.geometry.setAttribute('lineDistance', distances)
  guide.frustumCulled = false
  scene.add(guide)
  const positionOf = (id: Id) => bodies.find((b) => b.id === id)!.model.root.position
  let tracks = Infinity,
    last = Infinity
  let coords: ReturnType<typeof positions>
  const point = new V(),
    center = new V()
  const portrait = () => width < height * 0.91
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(4_000_000 / (width * height))))
    renderer.setSize(width, height, false)
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = height / 2
    camera.bottom = -height / 2
  }
  resize()
  window.addEventListener('resize', resize)
  function reset() {
    if (trackingStation) return station!.reset()
    yaw = focused === 'Jupiter' ? 0.65 : focused ? -0.1 : -0.65
    overhead = false
    pitch = focused === 'Jupiter' ? 0.78 : focused === 'Earth' ? 0.58 : focused ? 0.26 : 0.48
    if (event) {
      // Orient the camera along the line of sight at maximum alignment.
      const peak = positions(new Date(event.time))
      const [x, y] = peak.Earth
      yaw =
        event.kind === 'conjunction' ? Math.atan2(peak.Saturn[1] - y, peak.Saturn[0] - x) : Math.atan2(y, x)
      pitch = 0.55
    }
    zoom = goal = 1
    panX = panY = 0
  }
  reset()
  function focus(id: Id | null) {
    trackingStation = false
    event = null
    focused = id
    reset()
    if (id) zoom = 0.55
  }
  function magnify(ratio: number, x = width / 2, y = height / 2) {
    if (trackingStation) return station!.magnify(ratio)
    const target = goal * ratio
    if (focused && target < 0.24 && ratio < 1) {
      exit()
      return
    }
    const next = limit(target, focused ? 0.24 : 0.32, focused ? 1.85 : settings.real ? 160 : 6)
    if (!focused) {
      panX = ((panX + width / 2 - x) * next) / goal + x - width / 2
      panY = ((panY + height / 2 - y) * next) / goal + y - height / 2
    }
    goal = next
  }
  function rotate(dx: number, dy: number) {
    if (trackingStation) return station!.rotate(dx, dy)
    yaw -= dx * 0.006
    pitch = limit(pitch + dy * 0.006, -1.56, 1.56)
  }
  function draw(time: number, seconds: number, dt: number) {
    zoom += (goal - zoom) * (1 - Math.exp(-dt * 12))
    const panel = document.querySelector<HTMLElement>('#detail')!
    const side = panel.hidden ? 0 : panel.offsetWidth
    const bottom = side && width < 760 && (width <= height || height > 620) ? panel.offsetHeight : 0
    const right = bottom ? 0 : side
    if (trackingStation)
      return station!.draw(
        renderer,
        camera,
        time,
        seconds,
        dt,
        width,
        height,
        right,
        bottom,
        settings.paths,
      )
    const vertical = portrait() && !focused && !overhead && !side
    const scale = vertical
      ? Math.min(width / 1080, height / 1770)
      : Math.min((width - right) / 1570, (height - bottom) / (overhead ? 1850 : 980))
    const unit = focused
      ? (Math.min(width - right, height - bottom - 160) *
          (focused === 'Saturn' ? 0.173 : focused === 'Jupiter' ? 0.185 : 0.235)) /
        radii[focused]
      : scale
    camera.zoom = Math.max(0.03, unit * zoom)
    if (Math.abs(time - last) > 500) {
      coords = positions(new Date(time))
      last = time
    }
    const rebuild = Math.abs(time - tracks) > 86400000 * 14
    if (rebuild) tracks = time
    const subset = event && eventBodies[event.kind]
    const proportional = settings.real && !focused && !subset
    const date = new Date(last)
    for (const b of bodies) {
      const { id, path, model } = b
      const host = moons.includes(id) ? parent[id] : undefined
      const visible = subset
        ? subset.includes(id)
        : focused
          ? id === focused || host === focused
          : !host || (!proportional && (id === 'Moon' || zoom > 2))
      model.root.visible = !!visible
      path.visible =
        !!visible &&
        settings.paths &&
        id !== 'Sun' &&
        (!focused || (!!host && id !== focused)) &&
        (!subset || id === 'Moon')
      if (rebuild && id !== 'Sun') {
        const points = orbit(id, new Date(time)).map(([x, y, z]) => new V(x, z, -y))
        path.geometry.dispose()
        path.geometry = new T.BufferGeometry().setFromPoints(points)
      }
      if (!visible) continue
      const multiplier =
        event?.kind === 'conjunction'
          ? 55
          : event?.kind === 'transit'
            ? 420
            : proportional
              ? 25
              : route[id] / (au[id] || 1)
      const [x, y, z] = coords[id]
      model.root.position.set(x, z, -y).multiplyScalar(multiplier)
      path.scale.setScalar(multiplier)
      if (host && focused !== id) {
        const origin = positionOf(host)
        model.root.position.add(origin)
        path.position.copy(origin)
      }
      const radius = proportional ? Math.min(radii[id] * 0.42, au[id] * 6 || 4) : radii[id]
      model.root.scale.setScalar(radius)
      if (b.spinTime !== last) {
        b.spinTime = last
        b.angle = spin(id, date)
      }
      model.update(b.angle, seconds)
      if (id === focused) center.copy(model.root.position)
    }
    if (!focused) center.set(0, 0, 0)
    guide.visible = !!subset
    if (subset) {
      const start = positionOf(subset[0]),
        end = positionOf(subset[2])
      guide.geometry.setFromPoints([start, end])
      distances.setX(1, start.distanceTo(end))
      distances.needsUpdate = true
      const bounds = new T.Box3().setFromPoints(subset.map(positionOf))
      bounds.getCenter(center)
      const span = Math.max(300, bounds.getSize(point).length())
      camera.zoom =
        Math.min(
          (width - right) / (span + (event?.kind === 'conjunction' ? 360 : 315)),
          (height - bottom - 160) / 350,
        ) * zoom
    }
    belt.material.opacity = Math.min(0.59, camera.zoom * 0.68) * (settings.real ? 0.4 : 1)
    belt.visible = !focused && !subset && settings.rocks
    belt.scale.setScalar(settings.real ? 0.15 : 1)
    belt.rotation.y = (time / 86400000) * 0.0036
    camera.position.setFromSphericalCoords(12000, Math.PI / 2 - pitch, yaw).add(center)
    camera.lookAt(center)
    if (!focused && !overhead) camera.rotateZ(subset ? -0.16 : vertical ? -0.99 : -0.175)
    const inset = subset && event?.kind !== 'conjunction' ? Math.min(width * 0.05, 48) : 0
    camera.setViewOffset(width, height, right / 2 - panX - inset, bottom / 2 - panY, width, height)
    camera.updateMatrixWorld()
    const boxes: number[][] = []
    for (const b of bodies) {
      if (!b.model.root.visible) continue
      point.copy(b.model.root.position).project(camera)
      const x = ((point.x + 1) * width) / 2,
        y = ((1 - point.y) * height) / 2
      b.point.set(x, y, point.z)
      b.size = camera.zoom * b.model.root.scale.x
      if (x > -50 && x < width + 50 && y > -50 && y < height + 50) boxes.push([x, y, b.size, b.size])
    }
    for (const b of bodies) {
      const {
        id,
        point: { x, y },
        size,
        label,
        model,
      } = b
      const occluded = bodies.some(
        (other) =>
          other.model.root.visible &&
          other.point.z < b.point.z &&
          Math.hypot(x - other.point.x, y - other.point.y) + size * 0.5 < other.size,
      )
      if (
        occluded ||
        !model.root.visible ||
        !settings.labels ||
        id === focused ||
        (moons.includes(id) && !focused && !subset && zoom < 1.6)
      ) {
        if (!label.hidden) label.hidden = true
        continue
      }
      const d = Math.max(6, size) + (width > 759 ? 18 : 13)
      const w = info[id].name.length * (width > 759 ? 4.3 : 3.3) + 10
      let placed = false
      const options = [
        [0, d],
        [0, -d],
        [d + w, 0],
        [-d - w, 0],
        [0, d + 24],
        [0, -d - 24],
      ]
      for (const [dx, dy] of options) {
        const a = x + dx,
          c = y + dy
        if (
          a < w ||
          a > width - right - w ||
          c < (width < 760 ? 120 : 82) ||
          c > height - bottom - 76 ||
          boxes.some(([bx, by, bw, bh]) => Math.abs(a - bx) < w + bw && Math.abs(c - by) < 11 + bh)
        )
          continue
        placed = true
        label.style.transform =
          'translate3d(' + Math.round(a) + 'px,' + Math.round(c) + 'px,0) translate(-50%,-50%)'
        boxes.push([a, c, w, 12])
        break
      }
      if (label.hidden === placed) label.hidden = !placed
    }
    renderer.render(scene, camera)
  }

  type XY = { x: number; y: number }
  const pointers = new Map<number, XY>()
  function gesture() {
    const [a, b] = pointers.values()
    return !b
      ? { ...a, d: 0 }
      : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  let tap: XY | null = null
  function pick(x: number, y: number) {
    if (trackingStation) return station!.hit(x, y) ? 'ISS' : undefined
    return bodies
      .filter(
        (b) =>
          b.model.root.visible &&
          Math.hypot(b.point.x - x, b.point.y - y) <
            Math.max(20, b.size * (b.id === 'Saturn' ? 1.65 : 1.04)),
      )
      .sort((a, b) => a.point.z - b.point.z)[0]?.id
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    tap = pointers.size === 1 ? gesture() : null
  }
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) {
      canvas.style.cursor = pick(e.clientX, e.clientY) ? 'pointer' : 'grab'
      return
    }
    const before = gesture()
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const after = gesture()
    if (tap && Math.hypot(tap.x - after.x, tap.y - after.y) < 5) return
    tap = null
    const dx = after.x - before.x,
      dy = after.y - before.y
    if (before.d && after.d) magnify(after.d / before.d, after.x, after.y)
    if (!trackingStation && !focused && (before.d || e.shiftKey || e.buttons === 2)) {
      panX += dx
      panY += dy
    } else if (!before.d) rotate(dx, dy)
  }
  canvas.onpointerup = (e) => {
    if (tap) {
      const id = pick(tap.x, tap.y)
      if (id === 'ISS') inspectStation()
      else if (id && id !== focused) select(id)
    }
    tap = null
    pointers.delete(e.pointerId)
  }
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId)
    tap = null
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      magnify(Math.exp(-limit(e.deltaY * (e.ctrlKey ? 0.012 : 0.002), -0.52, 0.52)), e.clientX, e.clientY)
    },
    { passive: false },
  )
  return {
    localize(lang: 'es' | 'en', _message: string) {
      info = education(lang).info
      for (const b of bodies) b.label.textContent = info[b.id].name
    },
    station(view: StationView) {
      trackingStation = true
      station ??= stationScene()
      station.reset(view)
      for (const b of bodies) b.label.hidden = true
    },
    draw,
    focus,
    magnify,
    reset,
    rotate,
    overhead: () => {
      reset()
      overhead = true
      pitch = 1.56
    },
    align: (selected: SkyEvent) => {
      trackingStation = false
      event = selected
      focused = null
      reset()
    },
  }
}
