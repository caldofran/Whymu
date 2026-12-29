import * as T from 'three'
import { brass, wood, paper, globe, striped } from './materials.js'

const blue = paper('#123aba'), sky = paper('#4ca5ed'), gold = paper('#ffbd0a')
const ivory = paper('#fff9dc'), red = paper('#f03d1d'), dark = paper('#b12513')
const rose = paper('#ff8961'), peach = paper('#ffb07a'), ochre = paper('#b16628')
const sphere = new T.SphereGeometry(1, 64, 40)

function place(parent, obj, x, y, z) {
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
function mesh(parent, geometry, material, x, y, z) {
  return place(parent, new T.Mesh(geometry, material), x, y, z)
}
function ball(parent, mat, r, x, y, z) {
  const part = mesh(parent, sphere, mat, x, y, z)
  part.scale.setScalar(r)
  return part
}
function disk(parent, mat, r, h, x, y, z) {
  return mesh(parent, new T.CylinderGeometry(r, r, h, 96), mat, x, y, z)
}
function rod(parent, points, thickness = .022) {
  const curve = new T.CatmullRomCurve3(points.map(([x,y,z]) => new T.Vector3(x,y,z)))
  mesh(parent, new T.TubeGeometry(curve, 72, thickness, 10), brass, 0, 0, 0)
}
function cut(parent, mat, shape, z, depth = .06, edge = .012) {
  const geometry = new T.ExtrudeGeometry(shape, {
    depth, bevelThickness: edge, bevelSize: edge, bevelSegments: 3, curveSegments: 24,
  })
  return mesh(parent, geometry, mat, 0, 0, z)
}
function star(parent, x, y, z, r) {
  const shape = new T.Shape()
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, size = i % 2 ? r * .42 : r
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * size, Math.sin(a) * size)
  }
  return place(parent, cut(parent, gold, shape, 0, .04, .005), x, y, z)
}

function plinth(accent) {
  const model = new T.Group()
  for (let i = 0; i < 5; i++) {
    disk(model, wood, 1.84, .056, 0, .03 + i * .06, 0)
    if (i < 4) disk(model, ochre, 1.838, .005, 0, .06 + i * .06, 0)
  }
  disk(model, wood, 1.81, .034, 0, .31, 0)
  disk(model, accent, 1.47, .04, 0, .34, 0)
  disk(model, wood, 1.38, .025, 0, .37, 0)
  for (const x of [-1, 0, 1]) {
    const z = x === 0 ? 1.425 : 1.015
    ball(model, brass, .043, x, .36, z).scale.y = .022
  }
  return model
}

export function orrery() {
  const model = plinth(blue)
  disk(model, blue, .78, .16, 0, .46, 0)
  disk(model, gold, .57, .1, 0, .57, 0)
  disk(model, brass, .18, .16, 0, .7, 0)
  disk(model, brass, .058, 3.14, 0, 2.26, 0)
  const earth = place(model, new T.Group(), 0, 2.53, 0)
  earth.name = 'Earth'
  ball(earth, globe, 1.23, 0, 0, 0)
  const cloud = new T.Shape().moveTo(-.39, 0).quadraticCurveTo(-.44, .17, -.22, .14)
    .bezierCurveTo(-.16, .37, .1, .34, .16, .19).quadraticCurveTo(.36, .22, .4, 0)
  for (const [x,y,z,angle] of [[-.67,.38,1.02,-.52],[.51,-.47,1.03,.47],[.72,.52,-.9,2.52]]) {
    const piece = cut(earth, ivory, cloud, 0)
    piece.position.set(x,y,z)
    piece.rotation.y = angle
  }
  ball(model, brass, .09, 0, 3.82, 0)
  const lunar = place(model, new T.Group(), 0, 2.53, 0)
  lunar.name = 'Moon orbit'
  rod(lunar, [[0,1.29,0],[-1.27,1.07,0],[-1.93,.26,0],[-1.94,-.1,0]])
  ball(lunar, paper('#e2cfb7'), .33, -1.94, -.1, 0)
  const crater = paper('#c1a58f')
  for (const [x,y,r] of [[-.1,.1,.085],[.14,.02,.055],[0,-.17,.038]]) {
    ball(lunar, crater, r, x-1.94, y-.1, .29).scale.z = .028
  }
  star(lunar,-1.27,1.07,.015,.29)
  rod(model, [[0,.82,0],[1.26,1.04,-.53],[1.91,2.26,-1],[1.59,3.8,-.8]])
  star(model,1.74,1.69,-.82,.23)
  const saturn = place(model, new T.Group(), 1.58, 3.8, -.8)
  saturn.rotation.z = -.37
  ball(saturn, striped, .49, 0, 0, 0)
  for (const [r, hole, mat] of [[.88,.8,gold],[.77,.57,ivory]]) {
    const ring = new T.Shape().absarc(0,0,r,0,Math.PI*2,false)
    ring.holes.push(new T.Path().absarc(0,0,hole,0,Math.PI*2,true))
    cut(saturn, mat, ring, 0, .022, .005).rotation.x = -1.46
  }
  const hills = new T.Shape().moveTo(-1.26,.4).quadraticCurveTo(-1.18,1.24,-.58,.81)
    .quadraticCurveTo(-.1,1.63,.37,.84).quadraticCurveTo(1.04,1.19,1.2,.39)
  cut(model, sky, hills, -.64)
  star(model, -.76,.65,-.53,.13)
  return { model, pose: fraction => {
    lunar.rotation.y = fraction * Math.PI * 2
    earth.rotation.y = -.28 - fraction * Math.PI * 2
  }}
}

export function elbow() {
  const model = plinth(red)
  disk(model, gold, .69, .1, 0,.43,0)
  disk(model, brass, .12, .78, 0,.83,0)
  const shoulder = new T.Shape().moveTo(-1.78,.74)
    .bezierCurveTo(-1.9,1.26,-1.89,2.11,-1.52,2.25)
    .bezierCurveTo(-.97,2.44,-.64,2.06,-.24,2.11)
    .bezierCurveTo(.54,2.21,.99,1.85,1.46,1.79)
    .quadraticCurveTo(2.16,1.18,1.44,.94).quadraticCurveTo(-.69,.62,-1.78,.74)
  cut(model, peach, shoulder, -.28, .42, .04)
  disk(model, brass, .24, .12, 0,.81,0)
  cut(model, dark, new T.Shape().moveTo(-1.66,.86).lineTo(-1.44,1.41)
    .quadraticCurveTo(-.22,1.05,1.39,1.21).quadraticCurveTo(.22,.78,-1.66,.86),.16)
  cut(model, ivory, new T.Shape().moveTo(-1.6,1.22).quadraticCurveTo(-1.68,1.91,-1.27,1.62)
    .quadraticCurveTo(-.4,1.37,1.42,1.42).lineTo(1.42,1.16)
    .quadraticCurveTo(-.2,1.36,-1.6,1.22),.23)
  const biceps = new T.Shape().moveTo(-1.35,1.65)
    .bezierCurveTo(-.33,1.74,.22,2.82,1.17,1.64)
    .bezierCurveTo(.51,1.3,-.59,1.32,-1.35,1.65)
  cut(model, red, biceps, .31, .12, .025)
  cut(model, rose, new T.Shape().moveTo(-.91,1.62)
    .quadraticCurveTo(.54,2.37,1.02,1.68).quadraticCurveTo(.45,2.1,-.91,1.62),.45,.03)
  cut(model, red, new T.Shape().moveTo(-1.72,.96).quadraticCurveTo(-1.87,2.69,-.76,2.03)
    .quadraticCurveTo(-1.25,1.42,-1.72,.96),.15,.34,.03)
  const pivot = place(model, new T.Group(), 1.38,1.37,0)
  pivot.name = 'Elbow'
  const forearm = new T.Shape().moveTo(-.33,-.14)
    .bezierCurveTo(-.66,.95,-.22,1.41,-.22,2.09)
    .lineTo(.24,2.09).bezierCurveTo(.2,1.38,.67,.67,.42,-.09)
    .quadraticCurveTo(.09,-.61,-.33,-.14)
  cut(pivot, peach, forearm, .18,.31,.035)
  cut(pivot, red, new T.Shape().moveTo(-.21,.06)
    .bezierCurveTo(-.6,.81,-.16,1.35,-.15,1.96)
    .quadraticCurveTo(.16,1.07,-.21,.06),.52)
  cut(pivot, dark, new T.Shape().moveTo(.21,.02)
    .quadraticCurveTo(.59,.51,.19,1.85).quadraticCurveTo(.32,.68,.21,.02),.52)
  cut(pivot, ivory, new T.Shape().moveTo(-.09,.02).quadraticCurveTo(.09,.79,-.08,1.9)
    .lineTo(.17,1.9).quadraticCurveTo(.12,.98,.18,.01)
    .quadraticCurveTo(.03,-.21,-.09,.02),.57)
  const hand = place(pivot,new T.Group(),0,2,.29)
  cut(hand, peach, new T.Shape().moveTo(-.25,-.11).lineTo(-.61,.14)
    .quadraticCurveTo(-.64,.52,-.34,.62).lineTo(.13,.62)
    .quadraticCurveTo(.45,.43,.22,-.12),-.14,.51,.06)
  for (let i = 0; i < 4; i++) {
    const finger = new T.Shape().moveTo(-.075,.07).quadraticCurveTo(0,-.05,.076,.07)
      .lineTo(.076,.41).quadraticCurveTo(0,.52,-.075,.41)
    const piece = cut(hand, peach, finger,.4,.09,.028)
    piece.position.x = -.52 + .21 * i
    piece.position.y = .12 + .04 * Math.sin(i)
    piece.rotation.z = -.17
  }
  cut(hand, rose, new T.Shape().moveTo(.11,-.06).quadraticCurveTo(-.07,.29,-.46,.21)
    .quadraticCurveTo(-.69,.04,-.31,.01).lineTo(-.11,-.08),.5,.07,.03)
  disk(pivot, brass,.17,1.01,0,0,.2).rotation.x = Math.PI/2
  ball(pivot,brass,.163,0,0,.704).scale.z=.064
  return { model, pose: fraction => { pivot.rotation.z = .08 + fraction * .79 } }
}
