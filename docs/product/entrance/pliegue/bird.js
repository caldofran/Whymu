import * as T from 'three'
import { brass, paper } from '../taller/materials.js'

const blue = paper('#184aca'), navy = paper('#193699'), sky = paper('#48acf9')
const orange = paper('#ff7419'), rust = paper('#d94510'), cream = paper('#fff8dc')
const sun = paper('#ffc323'), ink = new T.MeshStandardMaterial({color:0x15121a, roughness:.39})
const gleam = new T.MeshBasicMaterial({color:0xffffff})
for (const mat of [blue,navy,sky,orange,rust,cream,sun]) mat.side = T.DoubleSide

function mount(parent, name, x, y, z, child = new T.Group()) {
  child.name = name
  child.position.set(x,y,z)
  parent.add(child)
  return child
}

// Flat normals and a separate UV projection per fold keep the facets crisp.
function fold(parent, mat, points, triangles) {
  const pos = [], uv = []
  for (const [a,b,c] of triangles) {
    const [p,q,r] = [a,b,c].map(i => new T.Vector3(...points[i]))
    const axis = q.clone().sub(p).normalize()
    const across = axis.clone().cross(r.clone().sub(p)).normalize().cross(axis)
    for (const v of [p,q,r]) {
      pos.push(...v.toArray())
      uv.push(v.dot(axis), v.dot(across))
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  parent.add(new T.Mesh(geo,mat))
}

function stud(parent, name, mat, x, y, z, r) {
  const pin = mount(parent,name,x,y,z,new T.Mesh(new T.SphereGeometry(r,24,16),mat))
  pin.scale.z = .5
  return pin
}

// The paper wraps over the back as well as the visible front.
function shell(parent, rows, colors) {
  const outline = [[0,1],[.77,.68],[1,.02],[.7,-.76],[0,-1],[-.7,-.76],[-1,.02],[-.77,.68]]
  const rings = rows.map(([y,w,d,z]) => outline.map(([x,v])=>[x*w,y,d*v+z]))
  for (let j=0;j<rings.length-1;j++) {
    const faces = new Map()
    for (let i=0;i<8;i++) {
      const mat = colors[j][Math.min(i,7-i)] ?? colors[j][0]
      if (!faces.has(mat)) faces.set(mat,[])
      const next = (i+1)%8
      faces.get(mat).push([i,next,i+8],[i+8,next,next+8])
    }
    for (const [mat,tris] of faces) fold(parent,mat,[...rings[j],...rings[j+1]],tris)
  }
  for (const i of [0,rings.length-1]) {
    fold(parent,colors[Math.max(0,i-1)][0],rings[i],Array.from({length:6},(_,k)=>[0,k+1,k+2]))
  }
}

function wing(bird, side, id) {
  const hinge = mount(bird,id+'Wing',side*.51,1.43,.04)
  const points = [[-.15,.05,0],[.09,.18,0],[.37,-.43,.12],[.36,-1.13,-.09],
    [.09,-.85,.04],[-.12,-.33,.09],[.04,-.26,.19]]
  const cover = mount(hinge,'',0,0,0)
  cover.scale.x = side
  fold(cover,blue,points,[[0,1,6],[1,2,6],[0,6,5],[5,6,4],[4,6,3]])
  fold(cover,navy,points,[[6,2,3]])
  stud(hinge,id+'Pin',brass,0,0,.14,.084)
  // The feathers can fan out about a second hinge, below the brass rivet.
  const wrist = mount(hinge,id+'Wrist',side*.17,-.41,-.04)
  for (let i=0;i<3;i++) {
    const vane = mount(wrist,id+'Fold'+i,-side*.17,.41,-.045*(i+1)+.04)
    vane.scale.x = side
    const tip = 1.03-i*.105
    const strip = [[0,.02,0],[.47,-tip,0],[.16,-tip+.04,.035],[.015,-.55,0],[.25,-.58,.085]]
    fold(vane,sky,strip,[[0,1,4],[4,1,2]])
    fold(vane,sky,strip,[[0,4,3],[3,4,2]])
  }
}

// Four sides, each with a second hinge along each diagonal. All twelve
// triangles share their hinge edges with the parent throughout the turn.
const half = .68
const sides = ['North','West','South','East']
const paperColors = ['#266ade','#2554c4','#3274da','#2157c5'].map(hex=>{
  const mat = paper(hex)
  mat.side = T.DoubleSide
  return mat
})

function sheet(model) {
  const page = mount(model,'Page',0,0,0)
  page.scale.setScalar(.0001)
  const h = half
  fold(page,blue,[[-h,-h,0],[h,-h,0],[h,h,0],[-h,h,0]],[[0,1,2],[0,2,3]])
  // The folded W on the inner square is revealed by the last two flaps.
  const w = [[-.54,.30,0],[-.32,.23,0],[-.19,-.12,0],[-.30,-.36,0],
    [0,.17,0],[0,-.16,0],[-.10,-.36,0]]
  for (const sign of [-1,1]) {
    const mark = mount(page,'',0,0,.005)
    mark.scale.x = sign
    fold(mark,cream,w,[[0,1,2],[0,2,3],[3,2,6],[2,4,5],[2,5,6]])
    fold(mark,sun,[w[0],w[1],[-.43,.17,.002]],[[0,1,2]])
  }
  sides.forEach((id,i)=>{
    const base = mount(page,'',0,0,0)
    base.rotation.z = i*Math.PI/2
    const flap = mount(base,id,0,h,0)
    fold(flap,paperColors[i],[[-h,0,0],[h,0,0],[0,h,0]],[[0,1,2]])
    for (const side of [-1,1]) {
      const corner = mount(flap,id+(side<0?'A':'B'),0,h,0)
      fold(corner,side<0?blue:paperColors[(i+2)%4],
        [[0,0,0],[side*h,-h,0],[side*2*h,0,0]],[[0,1,2]])
    }
  })
}

function ease(value,from,to) {
  return T.MathUtils.smoothstep(value,from,to)
}

function unfold(progress,key,rotate) {
  const tuck = ease(progress,.17,.48)
  const compact = ease(progress,.29,.438)
  const turn = ease(progress,.2,.68)
  const lift = .32*Math.sin(Math.PI*tuck)
  // Tuck the articulated bird into a thin packet during the edge-on turn.
  rotate('Pivot',-.14*tuck,Math.PI*2*turn,.24*Math.sin(Math.PI*turn))
  key('Pivot.position',[0,1.58+lift,0])
  const size = 1-.99999*compact
  key('Bird.scale',[size,size,1-.99999*ease(progress,.18,.42)])
  const open = .0001+.9999*ease(progress,.28,.435)
  key('Page.scale',[open,open,open])
  rotate('Page',.03*tuck,.07*tuck,Math.PI*.25*(1-ease(progress,.48,.96)))
  sides.forEach((id,i)=>{
    const delay = [.05,0,.075,.025][i]
    rotate(id, (Math.PI-.036)*(1-ease(progress,.45+delay,.715+delay)),0,0)
    for (const side of [-1,1]) {
      const offset = delay+(side===1?.06:0)
      const axis = new T.Vector3(side,-1,0).normalize()
      const gap = side === 1 ? .106 : .055
      const a = -side*(Math.PI-gap)*(1-ease(progress,.68+offset,.865+offset))
      key(id+(side<0?'A':'B')+'.quaternion',new T.Quaternion().setFromAxisAngle(axis,a).toArray())
    }
  })
}

export const flatTime = 6*.435

function animations() {
  const clips = []
  // Sample the pivots, not the vertex positions. The same clips export to glTF.
  for (const [kind,duration] of [['Curious',2.4],['Wave',1.8],['Hop',1.25],['Paper',6],
    ['Light',2.35],['Bend',2.5],['Inspect',1.9]]) {
    const frames = Math.round(duration*30)
    const times = Array.from({length:frames+1},(_,i)=>i*duration/frames)
    const values = {}
    function key(path, value) { (values[path] ??= []).push(...value) }
    function rotate(name,x,y,z) {
      key(name+'.quaternion', new T.Quaternion().setFromEuler(new T.Euler(x,y,z)).toArray())
    }
    function pulse(t,from,to) {
      const f = T.MathUtils.clamp((t-from)/(to-from),0,1)
      return Math.sin(Math.PI*f)**2
    }
    for (const s of times) {
      const t = s/duration
      const progress = kind === 'Paper' ? Math.min(1,Math.min(s,duration-s)/flatTime) : 0
      if (kind === 'Paper') unfold(progress,key,rotate)
      const tuck = ease(progress,.15,.41)
      const inspect = kind === 'Inspect' ? pulse(t,0,1) : 0
      const look = kind === 'Curious' ? pulse(t,0,.86) : inspect
      const follow = kind === 'Light' ? pulse(t,.32,1)-pulse(t,0,.62) : 0
      const bend = kind === 'Bend' ? pulse(t,.04,.96) : 0
      const flex = kind === 'Bend' ? pulse(t,.23,.55)+pulse(t,.55,.88) : 0
      const wave = kind === 'Wave' ? pulse(t,0,1) : 0
      const hop = kind === 'Hop'
      const spread = hop ? pulse(t,.06,.86) : pulse(progress,0,.31)
      const bob = hop ? pulse(t,0,.26)+pulse(t,.71,.99) : 0
      const flight = T.MathUtils.clamp((t-.23)/.5,0,1)
      const lift = hop ? 1.65*flight*(1-flight) : 0
      const blink = 1-.95*(kind==='Paper' ? ease(progress,.14,.27) : pulse(t,.71,.80))
      key('Jump.position',[0,lift,0])
      key('Body.position',[0,-.09*bob-.1*inspect,0])
      if (kind === 'Inspect') rotate('Body',.25*inspect,0,.24*inspect)
      rotate('Head',-.09*look+.13*bob+.95*tuck-.24*Math.abs(follow)+.28*flex,
        .33*look-.16*wave+.71*follow+.4*bend,.12+.31*look-.22*wave+.19*follow-.29*bend)
      rotate('Crest',.18*look+.5*bob+.91*tuck,0,.13*wave)
      rotate('Beak',.17*wave*(1-Math.cos(6*Math.PI*t)),0,0)
      for (const [side,id] of [[-1,'Left'],[1,'Right']]) {
        key(id+'Eye.scale',[1,blink,1])
        const flap = side === 1 ? wave*(2.08+.39*Math.sin(7*Math.PI*t)) : wave*.16
        const trace = Math.max(0,side*follow)
        const reach = flap + spread*(1.38-.63*Math.cos(8*Math.PI*t))
          + 1.98*trace + (side===1 ? 1.18*bend+.18*flex : .27*bend)
        rotate(id+'Wing',-.16-1.18*tuck,side*(.26+1.4*tuck),side*(reach+.035))
        rotate(id+'Wrist',0,0,side===1 ? 1.23*flex : 0)
        for (let i=0;i<3;i++) {
          rotate(id+'Fold'+i,0,0,-side*(i+1)*(.078+.11*reach))
        }
      }
    }
    const tracks = Object.entries(values).map(([path,data]) => path.endsWith('quaternion')
      ? new T.QuaternionKeyframeTrack(path,times,data) : new T.VectorKeyframeTrack(path,times,data))
    clips.push(new T.AnimationClip(kind,duration,tracks))
  }
  return clips
}

export function pliegue() {
  const model = new T.Group()
  model.name = 'Pliegue'
  const pivot = mount(model,'Pivot',0,1.58,0)
  sheet(pivot)
  const bird = mount(pivot,'Bird',0,0,0)
  const base = mount(bird,'',0,-1.58,0)
  const jump = mount(base,'Jump',0,0,0)
  const body = mount(jump,'Body',0,0,0)
  shell(body,[[.28,.32,.28,-.04],[.62,.61,.54,0],[1.13,.63,.53,.04],[1.6,.37,.31,0],[1.83,.24,.21,0]],
    [[rust,orange,blue,navy],[orange,orange,blue,navy],[orange,orange,blue,blue],[cream,orange,blue,blue]])
  const head = mount(body,'Head',0,1.99,0)
  shell(head,[[-.42,.34,.31,0],[-.17,.75,.66,.01],[.28,.78,.64,0],[.61,.53,.43,-.04],[.69,.2,.16,-.09]],
    [[cream,cream,navy,blue],[cream,cream,blue,blue],[blue,blue,blue,blue],[blue]])
  const crest = mount(head,'Crest',-.08,.62,-.09)
  for (const [x,hue,h] of [[-.48,sky,.18],[-.3,blue,.45]]) {
    fold(crest,hue,[[0,0,0],[x-.12,h-.08,-.2],[x+.09,h,-.14],[x+.08,h-.14,.03]],[[0,1,3],[1,2,3],[2,0,3]])
  }
  const beak = mount(head,'Beak',0,-.015,.63)
  const bill = [[-.24,0,-.09],[0,.115,0],[.24,0,-.09],[0,-.14,-.02],[0,.025,.66]]
  fold(beak,sun,bill,[[0,1,4],[1,2,4]])
  fold(beak,orange,bill,[[0,4,3],[3,4,2]])
  for (const [side,id] of [[-1,'Left'],[1,'Right']]) {
    const ear = mount(head,'',0,0,0)
    ear.scale.x = side
    fold(ear,blue,[[0,.14,.692],[.625,.3,.46],[0,.51,.564],[.37,.34,.59]],[[0,1,3],[0,3,2],[2,3,1]])
    const eye = mount(head,id+'Eye',side*.354,.055,.55)
    eye.rotation.y = side*.34
    stud(eye,'',ink,0,0,0,.108)
    stud(eye,'',gleam,-.027,.041,.051,.028)
    wing(body,side,id)
    const foot = mount(jump,id+'Foot',side*.22,0,0)
    foot.rotation.y = side*.24
    shell(foot,[[.025,.115,.26,.092],[.102,.105,.18,.09],[.15,.06,.062,.015],[.46,.08,.08,-.05]],
      [[orange],[rust],[orange]])
    fold(body,blue,[[0,.63,-.3],[side*.54,.21,-1.19],[0,.22,-.95],[side*.36,.56,-.36]],
      [[0,1,2],[0,3,1]])
  }
  const clips = animations()
  const mixer = new T.AnimationMixer(model)
  mixer.clipAction(clips[0]).play()
  mixer.update(0)
  return {model,clips,mixer}
}
