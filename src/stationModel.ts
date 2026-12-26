import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Point = [number, number, number]
type Finish = 'structure' | 'solar' | 'glass'

const xAxis = new T.Vector3(1, 0, 0)
const yAxis = new T.Vector3(0, 1, 0)
const white = 0xdce5ec
const silver = 0x9caab9
const shadow = 0x54637b
const dark = 0x283548
const gold = 0xc89252
const lightGold = 0xe9ba77

const vector = ([x, y, z]: Point) => new T.Vector3(x, y, z)

/** A procedural ISS, presented at a three-quarter angle in a unit bounding sphere. */
export function makeStation(): T.Group {
  const parts: Record<Finish, T.BufferGeometry[]> = { structure: [], solar: [], glass: [] }
  const identity = new T.Quaternion()
  const boxGeometry = new T.BoxGeometry()
  const squareGeometry = new T.PlaneGeometry()
  const transform = new T.Matrix4()
  const unitScale = new T.Vector3(1, 1, 1)

  function painted(
    geometry: T.BufferGeometry,
    tint: number,
    position = new T.Vector3(),
    orientation = identity,
    scale = unitScale,
    finish: Finish = 'structure',
  ) {
    geometry.applyMatrix4(transform.compose(position, orientation, scale))
    const color = new T.Color(tint)
    const colors = new Float32Array(geometry.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts[finish].push(geometry)
  }

  function box(at: Point, size: Point, tint: number, orientation = identity, finish: Finish = 'structure') {
    painted(boxGeometry.clone(), tint, vector(at), orientation, vector(size), finish)
  }

  function beam(start: Point, end: Point, width: number, tint: number, depth = width) {
    const axis = vector(end).sub(vector(start))
    const rotation = new T.Quaternion().setFromUnitVectors(yAxis, axis.clone().normalize())
    painted(
      boxGeometry.clone(),
      tint,
      vector(start).addScaledVector(axis, 0.5),
      rotation,
      new T.Vector3(width, axis.length(), depth),
    )
  }

  function tube(start: Point, end: Point, r0: number, r1: number, tint: number, sides = 16) {
    const axis = vector(end).sub(vector(start))
    const rotation = new T.Quaternion().setFromUnitVectors(yAxis, axis.clone().normalize())
    painted(
      new T.CylinderGeometry(r1, r0, axis.length(), sides),
      tint,
      vector(start).addScaledVector(axis, 0.5),
      rotation,
    )
  }

  function profile(start: Point, end: Point, outline: [number, number][], tint: number, sides = 24) {
    const axis = vector(end).sub(vector(start))
    const points = outline.map(([along, radius]) => new T.Vector2(radius, along * axis.length()))
    const rotation = new T.Quaternion().setFromUnitVectors(yAxis, axis.normalize())
    const geometry = new T.LatheGeometry(points, sides)
    painted(geometry, tint, vector(start), rotation)
  }

  function module(start: Point, end: Point, radius: number, tint = white) {
    const from = vector(start)
    const delta = vector(end).sub(from)
    const frame = new T.Quaternion().setFromUnitVectors(yAxis, delta.clone().normalize())
    const station = (t: number, dx = 0, dz = 0): Point =>
      new T.Vector3(dx, 0, dz).applyQuaternion(frame).add(from).addScaledVector(delta, t).toArray()
    profile(
      start,
      end,
      [
        [0, 0],
        [0, radius * 0.59],
        [0.04, radius * 0.76],
        [0.15, radius * 0.96],
        [0.23, radius],
        [0.77, radius],
        [0.86, radius * 0.96],
        [0.97, radius * 0.75],
        [1, radius * 0.59],
        [1, 0],
      ],
      tint,
    )
    for (const edge of [0.17, 0.81]) {
      tube(station(edge), station(edge + 0.025), radius * 0.992, radius * 0.992, silver, 24)
    }
    for (const angle of [0.1, 1.65, 3.3, 5]) {
      const dx = radius * Math.cos(angle)
      const dz = radius * Math.sin(angle)
      tube(station(0.28, dx, dz), station(0.72, dx, dz), 0.0045, 0.0045, silver, 6)
      for (const t of [0.28, 0.72]) {
        tube(station(t, dx, dz), station(t, dx * 0.94, dz * 0.94), 0.008, 0.008, gold, 6)
      }
    }
  }

  // The main truss is an open box with four longitudinal rails and triangulated bays.
  const bays = [
    -1.079, -0.934, -0.78, -0.62, -0.465, -0.3, -0.146, 0, 0.146, 0.3, 0.465, 0.62, 0.78, 0.934, 1.079,
  ]
  const corners: [number, number][] = [
    [-0.038, -0.04],
    [0.038, -0.04],
    [0.038, 0.04],
    [-0.038, 0.04],
  ]
  for (const [y, z] of corners) beam([bays[0], y, z], [bays[bays.length - 1], y, z], 0.014, white)
  for (const [bay, x] of bays.entries()) {
    for (const [side, [y, z]] of corners.entries()) {
      const [nextY, nextZ] = corners[(side + 1) % corners.length]
      beam([x, y, z], [x, nextY, nextZ], 0.012, silver)
      if (bay === bays.length - 1) continue
      const first: Point = [x, y, z]
      const second: Point = [bays[bay + 1], nextY, nextZ]
      if (bay % 2) {
        first[1] = nextY
        first[2] = nextZ
        second[1] = y
        second[2] = z
      }
      beam(first, second, 0.009, side === 2 ? white : silver)
    }
  }
  box([0, 0, 0.023], [0.235, 0.104, 0.11], shadow)
  for (const side of [-1, 1]) {
    box([side * 0.29, -0.018, 0], [0.12, 0.055, 0.063], shadow)
    box([side * 0.487, 0.008, 0.036], [0.085, 0.056, 0.032], silver)
    box([side * 0.487, 0.006, 0.053], [0.061, 0.04, 0.009], dark)
    for (const dy of [-0.012, 0, 0.012]) {
      box([side * 0.487, dy + 0.006, 0.059], [0.055, 0.003, 0.006], silver)
    }
    for (const x of [side * 0.685, side * 0.952]) {
      tube([x - 0.043, 0, 0], [x + 0.043, 0, 0], 0.058, 0.058, shadow)
      for (const off of [-0.034, 0.028]) {
        tube([x + off, 0, 0], [x + off + 0.009, 0, 0], 0.061, 0.061, silver)
      }
    }
  }

  // Eight thin photovoltaic blankets, with individual cells on the front and back.
  const cellColors = [0x234d94, 0x2659a8, 0x2d61b5, 0x2c5dad, 0x376cc1]
  const turnBack = new T.Quaternion().setFromAxisAngle(yAxis, Math.PI)
  for (const bank of [-0.952, -0.685, 0.685, 0.952]) {
    for (const direction of [-1, 1]) {
      const tilt = new T.Quaternion().setFromEuler(new T.Euler(0.11 * direction, bank * 0.21, 0))
      const point = (x: number, y: number, z: number) =>
        new T.Vector3(x, y * direction, z).applyQuaternion(tilt).add(new T.Vector3(bank, 0, 0))
      const width = 0.204
      const start = 0.132
      const length = Math.abs(bank) > 0.9 ? 0.628 : 0.659
      const middle = start + length / 2
      const tip = start + length
      const solarBox = (x: number, y: number, z: number, size: Point, tint: number) =>
        box(point(x, y, z).toArray(), size, tint, tilt)
      tube(point(0, 0.036, 0).toArray(), point(0, start, 0).toArray(), 0.018, 0.012, silver, 10)
      for (const side of [-1, 1]) {
        beam(point(0, 0.054, 0).toArray(), point(side * 0.083, start + 0.005, 0).toArray(), 0.008, gold)
        solarBox(side * (width / 2 + 0.001), middle, 0, [0.008, length + 0.013, 0.013], gold)
      }
      solarBox(0, middle, 0, [width, length, 0.008], 0x142447)
      for (const y of [start, tip]) {
        solarBox(0, y, 0, [width + 0.014, 0.011, 0.016], lightGold)
      }
      const columns = 8
      const rows = 16
      const cellWidth = (width - 0.014) / columns
      const cellHeight = (length - 0.025) / rows
      for (let row = 0; row < rows; row++) {
        const cy = start + 0.0125 + (row + 0.5) * cellHeight
        for (let col = 0; col < columns; col++) {
          const cx = (col - (columns - 1) / 2) * cellWidth
          const pattern = (row * 3 + col * 7 + Math.floor(row / 4)) % cellColors.length
          const size = new T.Vector3(cellWidth - 0.0015, cellHeight - 0.002, 1)
          painted(squareGeometry.clone(), cellColors[pattern], point(cx, cy, 0.0045), tilt, size, 'solar')
          painted(
            squareGeometry.clone(),
            cellColors[(pattern + 3) % cellColors.length],
            point(cx, cy, -0.0045),
            tilt.clone().multiply(turnBack),
            size,
            'solar',
          )
        }
      }
      for (const fraction of [0.25, 0.5, 0.75]) {
        solarBox(0, start + length * fraction, 0, [width + 0.006, 0.004, 0.013], gold)
      }
      solarBox(0, middle, -0.011, [0.009, length, 0.011], silver)
    }
  }

  // Pale thermal radiators sit inboard of the blue arrays.
  for (const side of [-1, 1]) {
    const base = new T.Vector3(side * 0.405, -0.041, -0.025)
    const tilt = new T.Quaternion().setFromEuler(new T.Euler(-0.2, side * 0.38, side * 0.17))
    const at = (x: number, y: number, z: number) =>
      new T.Vector3(x, y, z).applyQuaternion(tilt).add(base).toArray()
    beam(at(0, 0, -0.003), at(0, -0.28, -0.003), 0.017, silver)
    for (let i = 0; i < 3; i++) {
      const cy = -0.085 - i * 0.075
      box(at(0, cy, 0), [0.137, 0.07, 0.009], i % 2 ? 0xc4d2e0 : white, tilt)
      for (const rib of [-0.022, 0, 0.022]) {
        box(at(0, cy + rib, 0.005), [0.131, 0.003, 0.003], silver, tilt)
      }
    }
  }

  // Laboratories and connecting nodes, along the spine and across the branches.
  box([0, 0, 0.103], [0.153, 0.12, 0.114], silver)
  module([0, -0.083, 0.155], [0, 0.119, 0.155], 0.104)
  module([0, -0.28, 0.159], [0, -0.062, 0.159], 0.091)
  module([0, -0.395, 0.168], [0, -0.265, 0.168], 0.083)
  module([0, 0.105, 0.157], [0, 0.292, 0.157], 0.078, 0xcad3db)
  module([0, 0.278, 0.164], [0, 0.456, 0.171], 0.068, 0xaab5c5)
  module([0, -0.225, 0.157], [0.326, -0.225, 0.191], 0.073)
  module([-0.289, -0.248, 0.157], [0, -0.229, 0.172], 0.061)
  module([0.053, 0.033, 0.159], [0.26, 0.032, 0.172], 0.074)
  module([-0.168, 0.012, 0.145], [0, 0.012, 0.146], 0.067, 0xbecad8)
  tube([-0.32, -0.249, 0.155], [-0.287, -0.249, 0.155], 0.032, 0.035, silver)
  box([0.37, -0.221, 0.188], [0.137, 0.058, 0.094], silver)
  for (const x of [0.334, 0.374, 0.413]) {
    box([x, -0.215, 0.242], [0.027, 0.044, 0.027], white)
    box([x, -0.216, 0.257], [0.018, 0.032, 0.005], dark)
  }
  box([0.175, -0.194, 0.246], [0.087, 0.038, 0.038], 0xc7d7e5)
  for (const x of [-0.159, -0.078, 0.073, 0.152, 0.225]) {
    const y = x > 0 ? -0.265 : -0.25
    beam([x, y - 0.021, 0.219], [x, y + 0.021, 0.219], 0.006, lightGold)
  }

  // The Cupola's seven windows are drawn separately from its pale aluminum ribs.
  const cupola = new T.Vector3(0.19, 0.034, 0.205)
  const windowRadius = 0.083
  const capRadius = 0.055
  const sideDepth = 0.063
  const cupolaAt = (radius: number, angle: number, depth: number) =>
    new T.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), depth).add(cupola)
  tube(cupolaAt(0, 0, -0.02).toArray(), cupolaAt(0, 0, 0.027).toArray(), 0.061, windowRadius, silver, 6)
  // Build each trapezoid directly so window facets and ribs stay in the same orientation.
  for (let facet = 0; facet < 6; facet++) {
    const a = (facet * Math.PI) / 3
    const b = a + Math.PI / 3
    const outerA = cupolaAt(windowRadius, a, 0.027)
    const outerB = cupolaAt(windowRadius, b, 0.027)
    const innerA = cupolaAt(capRadius, a, sideDepth + 0.027)
    const innerB = cupolaAt(capRadius, b, sideDepth + 0.027)
    const corners = [
      outerA.clone().lerp(outerB, 0.11).lerp(innerA, 0.13),
      outerB.clone().lerp(outerA, 0.11).lerp(innerB, 0.13),
      innerB.clone().lerp(innerA, 0.12).lerp(outerB, 0.12),
      innerA.clone().lerp(innerB, 0.12).lerp(outerA, 0.12),
    ]
    for (const [vertices, tint, finish] of [
      [[outerA, outerB, innerB, innerA], white, 'structure'],
      [corners, facet % 2 ? 0x194061 : 0x285c82, 'glass'],
    ] as const) {
      const panel = new T.BufferGeometry()
      const raised = finish === 'glass' ? 0.0015 : 0
      const normalAngle = (a + b) / 2
      panel.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          vertices.flatMap((v) =>
            v
              .clone()
              .add(new T.Vector3(Math.cos(normalAngle) * raised, Math.sin(normalAngle) * raised, raised))
              .toArray(),
          ),
          3,
        ),
      )
      panel.setIndex([0, 1, 2, 0, 2, 3])
      panel.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
      panel.computeVertexNormals()
      painted(panel, tint, undefined, identity, undefined, finish)
    }
  }
  tube(cupolaAt(0, 0, 0.089).toArray(), cupolaAt(0, 0, 0.097).toArray(), capRadius, capRadius, white, 18)
  const windowCenter = cupolaAt(0, 0, 0.101)
  const face = new T.CircleGeometry(capRadius * 0.78, 24)
  painted(face, 0x194267, windowCenter, identity, unitScale, 'glass')
  const glint = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -0.42)
  box(
    windowCenter
      .clone()
      .add(new T.Vector3(-0.007, 0.012, 0.001))
      .toArray(),
    [0.046, 0.004, 0.002],
    0x5da2c7,
    glint,
    'glass',
  )

  // A white crew capsule and a smaller Soyuz-shaped spacecraft are docked to opposite ends.
  const pass = (a: Point, b: Point, t: number): Point => vector(a).lerp(vector(b), t).toArray()
  const crewNose: Point = [0, -0.392, 0.175]
  const crewBase: Point = [-0.035, -0.593, 0.221]
  const crewAt = (t: number) => pass(crewNose, crewBase, t)
  tube(crewAt(-0.057), crewAt(0.21), 0.034, 0.038, silver)
  tube(crewAt(0.2), crewAt(0.265), 0.045, 0.045, dark)
  profile(
    crewAt(0.25),
    crewAt(1),
    [
      [0, 0],
      [0, 0.043],
      [0.08, 0.049],
      [0.34, 0.06],
      [0.72, 0.083],
      [0.87, 0.084],
      [1, 0.078],
      [1, 0],
    ],
    white,
  )
  tube(crewAt(0.926), crewAt(0.992), 0.081, 0.08, dark, 24)
  const crewWindow = new T.Quaternion().setFromEuler(new T.Euler(-0.16, -0.01, -0.18))
  for (const [x, y] of [
    [-0.032, -0.469],
    [0.001, -0.473],
  ]) {
    box([x, y, 0.252], [0.021, 0.025, 0.003], 0x2b526f, crewWindow, 'glass')
  }
  const soyuzNose: Point = [0, 0.448, 0.172]
  const soyuzBase: Point = [-0.022, 0.647, 0.223]
  const soyuzAt = (t: number) => pass(soyuzNose, soyuzBase, t)
  tube(soyuzAt(-0.066), soyuzAt(0.14), 0.029, 0.035, gold)
  painted(new T.SphereGeometry(0.05, 18, 12), 0x8c9898, vector(soyuzAt(0.29)))
  tube(soyuzAt(0.42), soyuzAt(0.72), 0.037, 0.056, 0xb8c3cc)
  tube(soyuzAt(0.71), soyuzAt(0.97), 0.056, 0.047, shadow)
  tube(soyuzAt(0.94), soyuzAt(1.038), 0.024, 0.025, dark, 12)
  for (const side of [-1, 1]) {
    const x = soyuzBase[0] + side * 0.087
    box([x, 0.614, 0.21], [0.139, 0.012, 0.013], lightGold)
    box([x + side * 0.046, 0.614, 0.21], [0.114, 0.043, 0.01], dark)
    for (let i = -2; i <= 2; i++) {
      box([x + side * 0.046 + i * 0.022, 0.614, 0.217], [0.019, 0.035, 0.005], 0x3867ab, identity, 'solar')
    }
  }

  // Canadarm2 and a small dish extend from the otherwise compact pressurized assembly.
  const arm: Point[] = [
    [-0.22, -0.03, 0.116],
    [-0.302, 0.106, 0.134],
    [-0.262, 0.248, 0.2],
    [-0.147, 0.293, 0.241],
  ]
  for (let i = 0; i < arm.length - 1; i++) {
    const a = arm[i]
    const b = arm[i + 1]
    tube(a, b, 0.009, 0.009, shadow, 10)
    tube(pass(a, b, 0.16), pass(a, b, 0.85), 0.016, 0.013, white, 10)
  }
  for (const joint of arm) {
    painted(new T.SphereGeometry(0.024, 12, 8), silver, vector(joint))
  }
  const dishBase: Point = [0.117, 0.176, 0.159]
  const dishFace: Point = [0.181, 0.234, 0.221]
  tube([0.036, 0.153, 0.147], dishBase, 0.008, 0.008, silver, 8)
  profile(
    dishBase,
    dishFace,
    [
      [0, 0],
      [0.02, 0.01],
      [0.18, 0.017],
      [0.29, 0.029],
      [0.49, 0.047],
      [0.54, 0.048],
      [0.4, 0.027],
      [0.28, 0],
    ],
    white,
    16,
  )
  tube(pass(dishBase, dishFace, 0.28), pass(dishBase, dishFace, 0.63), 0.0055, 0.004, gold, 8)

  const root = new T.Group()
  root.name = 'International Space Station'
  const rotation = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.23, -0.34, 0.17))
  const finishes: Record<Finish, T.MeshStandardMaterial> = {
    structure: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.12 }),
    solar: new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.49,
      metalness: 0.18,
      emissive: 0x14294b,
      emissiveIntensity: 0.52,
    }),
    glass: new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.29,
      metalness: 0.16,
      emissive: 0x122139,
      emissiveIntensity: 0.38,
    }),
  }
  const bounds = new T.Box3()
  const meshes = (Object.keys(parts) as Finish[]).map((finish) => {
    const geometry = mergeGeometries(parts[finish])
    for (const part of parts[finish]) part.dispose()
    geometry.applyMatrix4(rotation)
    geometry.computeBoundingBox()
    bounds.union(geometry.boundingBox!)
    const mesh = new T.Mesh(geometry, finishes[finish])
    mesh.name = finish
    return mesh
  })
  boxGeometry.dispose()
  squareGeometry.dispose()
  const center = bounds.getCenter(new T.Vector3())
  let radius = 0
  for (const { geometry } of meshes) {
    geometry.translate(-center.x, -center.y, -center.z)
    const positions = geometry.getAttribute('position')
    const vertex = new T.Vector3()
    for (let i = 0; i < positions.count; i++) {
      radius = Math.max(radius, vertex.fromBufferAttribute(positions, i).length())
    }
  }
  for (const mesh of meshes) {
    mesh.geometry.scale(1 / radius, 1 / radius, 1 / radius)
    root.add(mesh)
  }
  return root
}
