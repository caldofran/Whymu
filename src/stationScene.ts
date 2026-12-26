import * as T from 'three'
import { stationFrame, type TrackSample, type IssFix, ISS_LAUNCH_MS } from './iss'
import { makeStation } from './stationModel'
import { makeWorld } from './worlds'

export type StationView = 'orbit' | 'model'
const rad = Math.PI / 180
const earthAxis = new T.Vector3(0, 1, 0)
// The map texture has Greenwich at u=.5 (+X), with east towards -Z.
function geodetic(fix: IssFix, radius: number) {
  return new T.Vector3().setFromSphericalCoords(radius, (90 - fix.lat) * rad, (90 + fix.lon) * rad)
}

export function stationScene() {
  const scene = new T.Scene()
  const light = new T.DirectionalLight(0xffffff, 2.7)
  scene.add(light, new T.AmbientLight(0xe4eeff, 0.92))
  const earth = makeWorld('Earth', true)
  const station = makeStation()
  const display = new T.Group()
  display.add(station)
  earth.root.scale.setScalar(100)
  const marker = new T.Mesh(new T.SphereGeometry(2.4, 16, 12), new T.MeshBasicMaterial({ color: 0xffe26e }))
  const stem = new T.Line(
    new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
    new T.LineBasicMaterial({ color: 0xffdf77 }),
  )
  const trail = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: 0xffdb72, transparent: true, opacity: 0.93 }),
  )
  scene.add(earth.root, display, marker, stem, trail)
  let lastTrack: TrackSample[] | undefined
  let mode: StationView = 'orbit'
  let target = 1,
    zoom = 1
  let yaw = 0,
    pitch = 0,
    tracking = true
  const screen = new T.Vector3()
  let hitRadius = 0
  function reset(next: StationView = mode) {
    mode = next
    target = zoom = 1
    yaw = pitch = 0
    tracking = true
  }
  function draw(
    renderer: T.WebGLRenderer,
    camera: T.OrthographicCamera,
    time: number,
    seconds: number,
    dt: number,
    width: number,
    height: number,
    right: number,
    bottom: number,
    showPath: boolean,
  ) {
    const orbit = mode === 'orbit'
    const available = time >= ISS_LAUNCH_MS
    const globe = orbit || !available
    earth.root.visible = globe
    display.visible = available
    marker.visible = stem.visible = orbit && available
    trail.visible = marker.visible && showPath
    zoom += (target - zoom) * (1 - Math.exp(-dt * 12))
    const space = Math.max(100, Math.min(width - right - 30, height - bottom - (height < 600 ? 150 : 240)))
    camera.zoom = Math.max(0.08, (space * zoom) / (globe ? 318 : 221))
    if (globe) earth.update(0, seconds)
    if (!available) {
      display.position.set(0, 0, 0)
    } else if (globe) {
      const { fix, track } = stationFrame(time)
      if (tracking && available) {
        yaw = (fix.lon + 90) * rad - 1.08
        pitch = fix.lat * rad * 0.6 - 0.13
      }
      const foot = geodetic(fix, 101)
      // Height and station size are exaggerated so both can be seen from Earth orbit.
      display.position.copy(geodetic(fix, 100 + fix.altitude / 10))
      display.scale.setScalar(21)
      marker.position.copy(foot)
      stem.geometry.setFromPoints([foot, display.position])
      stem.frustumCulled = false
      if (trail.visible && lastTrack !== track) {
        // Freeze Earth's rotation for the 3D orbital arc. The map uses the
        // unmodified geographic coordinates of each successive ground point.
        const points = track.map((sample) => {
          const point = geodetic(sample.fix, 100 + sample.fix.altitude / 10)
          return point.applyAxisAngle(earthAxis, ((sample.time - time) * 2 * Math.PI) / 86164090)
        })
        trail.geometry.dispose()
        trail.geometry = new T.BufferGeometry().setFromPoints(points)
        lastTrack = track
      }
    } else {
      display.position.set(0, 0, 0)
      display.scale.setScalar(100)
    }
    camera.position.setFromSphericalCoords(12000, Math.PI / 2 - pitch, yaw)
    camera.lookAt(0, 0, 0)
    if (globe) display.quaternion.copy(camera.quaternion)
    else display.quaternion.identity()
    light.position.set(-5, 5, 4).applyQuaternion(camera.quaternion)
    const verticalOffset = bottom ? -12 : height < 600 ? 5 : 21
    // During a pinch, pull the tracked spacecraft towards the centre of the frame.
    const blend = orbit && tracking && available ? T.MathUtils.clamp((zoom - 1) / 0.8, 0, 1) : 0
    const focus = display.position.clone().applyQuaternion(camera.quaternion.clone().invert())
    const offsetX = focus.x * camera.zoom * blend
    const offsetY = focus.y * camera.zoom * blend
    camera.setViewOffset(
      width,
      height,
      right / 2 + (globe ? space * 0.035 : 0) + offsetX,
      bottom / 2 + verticalOffset - offsetY,
      width,
      height,
    )
    camera.updateMatrixWorld()
    screen.copy(display.position).project(camera)
    hitRadius =
      orbit && available && (focus.z > 0 || Math.hypot(focus.x, focus.y) > 100)
        ? Math.max(24, camera.zoom * 22)
        : 0
    screen.set(((screen.x + 1) * width) / 2, ((1 - screen.y) * height) / 2, 0)
    renderer.render(scene, camera)
  }
  return {
    draw,
    reset,
    rotate(dx: number, dy: number) {
      tracking = false
      yaw -= dx * 0.008
      pitch = T.MathUtils.clamp(pitch + dy * 0.008, -1.56, 1.56)
    },
    magnify(ratio: number) {
      target = T.MathUtils.clamp(target * ratio, 0.55, 2.3)
    },
    hit(x: number, y: number) {
      return Math.hypot(x - screen.x, y - screen.y) < hitRadius
    },
  }
}
