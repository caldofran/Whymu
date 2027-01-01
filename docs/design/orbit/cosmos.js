// Continuous views share a 760 × 430 drawing space. All distances and speeds are illustrative.
const PI = Math.PI,
  TAU = 2 * PI,
  W = 760,
  H = 430
const bound = (v, a, b) => Math.max(a, Math.min(v, b)),
  blend = (a, b, f) => a + (b - a) * f
const rrng = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function stops(g, colors) {
  colors.forEach(([f, c]) => g.addColorStop(f, c))
  return g
}
function disk(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = color
  c.fill()
}
function ellipse(c, x, y, a, b, color, w = 0) {
  c.beginPath()
  c.ellipse(x, y, a, Math.max(0.05, b), 0, 0, TAU)
  if (w) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
function strokeLine(c, x, y, u, v, col, w = 2) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function poly(c, p, col) {
  c.beginPath()
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fillStyle = col
  c.fill()
}
function skyPaint(c, id) {
  const random = rrng(821),
    g = stops(c.createRadialGradient(370, 203, 0, 385, 210, 455), [
      [0, id === 22 ? '#343346' : '#243655'],
      [0.56, '#18243b'],
      [1, '#101828'],
    ])
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  if (id === 22) {
    for (let i = 20; i < W; i += 24) for (let j = 12; j < H; j += 24) disk(c, i, j, 1, '#c4cce719')
    return
  }
  for (let i = 0; i < 196; i++) {
    const x = random() * W,
      y = random() * H,
      r = 0.42 + random() ** 3 * 1.35
    c.globalAlpha = 0.35 + random() * 0.48
    disk(c, x, y, r, i % 6 ? '#dceaff' : '#fbe2b1')
    if (i % 34 === 0) {
      strokeLine(c, x - 4, y, x + 4, y, '#b4d7ff', 1.25)
      strokeLine(c, x, y - 4, x, y + 4, '#d7e8ff', 1.25)
    }
  }
  c.globalAlpha = 1
}
function drawBall(c, z) {
  const rand = rrng(57),
    r = 115
  c.save()
  c.beginPath()
  c.ellipse(0, 0, r, 107, 0, 0, TAU)
  c.clip()
  c.fillStyle = '#bd7446'
  c.fillRect(-120, -120, 240, 240)
  const latitudes = [
    [-106, '#a57259'],
    [-90, '#df9f67'],
    [-86, '#da9a60'],
    [-80, '#f8bb78'],
    [-66, '#da8f58'],
    [-61, '#ffca85'],
    [-46, '#e9a365'],
    [-39, '#ffd289'],
    [-32, '#f3b77b'],
    [-25, '#ffc980'],
    [-9, '#ffde9e'],
    [13, '#fac386'],
    [19, '#ffcf89'],
    [22, '#eca66a'],
    [40, '#d8885a'],
    [44, '#ffa96d'],
    [56, '#f3b071'],
    [67, '#d78155'],
    [75, '#bd674e'],
    [78, '#ee9466'],
    [91, '#b2594d'],
  ]
  function stripe(y) {
    const cy = y * Math.sqrt(1 - z * z),
      half = Math.sqrt(Math.max(0, 115 ** 2 - ((y * 115) / 107) ** 2))
    c.beginPath()
    c.moveTo(-119, cy)
    for (let x = -half; x <= half; x += 2) c.lineTo(x, cy + z * Math.sqrt(Math.max(0, half * half - x * x)))
    c.lineTo(119, cy)
  }
  for (let [y, col] of latitudes) {
    stripe(y)
    c.lineTo(120, 136)
    c.lineTo(-120, 136)
    c.fillStyle = col
    c.fill()
  }
  for (let i = 0; i < 70; i++) {
    stripe(rand() * 210 - 105)
    c.lineWidth = 0.25 + rand() * 1.28
    c.strokeStyle = i % 2 ? '#ffde9f50' : '#a9685222'
    c.stroke()
  }
  const g = stops(c.createRadialGradient(-46, -55, 5, -58, -58, 194), [
    [0, '#fffada8c'],
    [0.42, '#ffe3bd33'],
    [0.67, '#bf67382b'],
    [0.84, '#732c3f88'],
    [0.95, '#291934e5'],
    [1, '#272546'],
  ])
  c.fillStyle = g
  c.fillRect(-120, -120, 240, 240)
  if (Math.abs(z) < 0.41) {
    c.save()
    c.translate(0, 4)
    c.scale(1, Math.sign(z || 1))
    c.beginPath()
    c.ellipse(0, 0, 205, Math.abs(z) * 198 + 0.8, 0, 0, PI)
    c.lineWidth = 7
    c.strokeStyle = '#69403e3c'
    c.stroke()
    c.restore()
  }
  c.restore()
}
const ringBands = [
  [139, 144, '#84766f'],
  [145, 158, '#af9479'],
  [160, 166, '#efbf87'],
  [167, 177, '#C8945b'],
  [178, 208, '#f2c48e'],
  [209, 215, '#ffe0ab'],
  [216, 220, '#e7aa65'],
  [227, 233, '#a77854'],
  [233, 250, '#eabd89'],
  [251, 255, '#fee2ad'],
  [260, 261.4, '#d89862'],
]
function drawRings(c, z, front) {
  const rand = rrng(183),
    sign = (front ? 1 : -1) * Math.sign(z)
  c.save()
  c.scale(1, Math.abs(z) * sign)
  for (let [a, b, color] of ringBands) {
    c.beginPath()
    c.arc(0, 0, b, 0, PI)
    c.arc(0, 0, a, PI, 0, true)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  for (let i = 0; i < 110; i++) {
    let radius = 144 + rand() * 110
    if (radius > 220 && radius < 227) continue
    c.beginPath()
    c.arc(0, 0, radius, 0, PI)
    c.lineWidth = rand() + 0.32
    c.strokeStyle = i % 3 ? '#ac75593d' : '#fff0c480'
    c.stroke()
  }
  c.restore()
}
function saturnCanvas(c, x, y, scale, z, rot = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(scale, scale)
  if (Math.abs(z) > 0.002) drawRings(c, z, false)
  drawBall(c, z)
  if (Math.abs(z) > 0.002) drawRings(c, z, true)
  else strokeLine(c, -261, 0, 261, 0, '#ffda9d', 1.9)
  c.restore()
}
function mintTarget(c, x, y, r, icon = 'plus') {
  c.save()
  c.translate(x, y)
  c.lineCap = 'round'
  ellipse(c, 0, 0, r + 8, r + 8, '#75ecdc3c', 5)
  disk(c, 0, 0, r, '#6bead9')
  ellipse(c, 0, 0, r, r, '#ccfff6', 1.6)
  const hue = '#07313c'
  if (icon === 'plus') {
    ellipse(c, -3, -3, 11, 11, hue, 3)
    strokeLine(c, 6, 6, 14, 14, hue, 4)
    strokeLine(c, -8, -3, 2, -3, hue, 2.4)
    strokeLine(c, -3, -8, -3, 2, hue, 2.4)
  } else if (icon === 'move') {
    for (let q of [-1, 1]) {
      strokeLine(c, -8, q * 6, 0, q * 14, hue, 4)
      strokeLine(c, 8, q * 6, 0, q * 14, hue, 4)
    }
  } else if (icon === 'tap') {
    disk(c, 0, 0, 9, hue)
    disk(c, 0, 0, 5, '#fff')
  }
  c.restore()
}
const rocks = (() => {
  let r = rrng(6227)
  return Array.from({ length: 225 }, (_, i) => ({
    x: r() * 1.14 - 0.07,
    y: r(),
    rot: r() * TAU,
    r: 2.5 + r() ** 3 * 17,
    seed: i + 22,
  }))
})()
function shard(c, x, y, r, ang, seed) {
  let rng = rrng(seed)
  c.save()
  c.translate(x, y)
  c.rotate(ang)
  c.scale(r, r)
  let a = Array.from({ length: 7 }, (_, i) => {
    let b = (i * TAU) / 7,
      t = 0.65 + rng() * 0.52
    return [t * Math.cos(b), t * 0.85 * Math.sin(b)]
  })
  poly(c, a, '#6598ce')
  let center = [0.25, -0.13]
  for (let j = 0; j < a.length; j++) {
    const brightness = (Math.sin((j * TAU) / 7 + ang + 1.06) + 1) / 2
    poly(
      c,
      [a[j], a[(j + 1) % 7], center],
      ['#f1ffff', '#b7edff', '#8cceeb', '#5f99c8', '#446b9d'][Math.floor(brightness * 4.99)],
    )
  }
  c.restore()
}
function fieldPaint(c, m) {
  c.save()
  const glow = stops(c.createRadialGradient(390, 217, 5, 390, 217, 422), [
    [0, '#1c406b'],
    [1, '#10192c'],
  ])
  c.fillStyle = glow
  c.fillRect(0, 0, W, H)
  // Local segment of a broad annulus. Inner paths advance slightly faster.
  function curve(x) {
    return (x - 380) ** 2 / 5400 - 0.15 * (x - 380)
  }
  for (let i = 0; i < 11; i++) {
    let y = 53 + 31 * i
    c.beginPath()
    for (let x = 0; x <= W; x += 10) c.lineTo(x, y + curve(x))
    c.strokeStyle = '#8fd5ff16'
    c.lineWidth = 1.6
    c.stroke()
  }
  const travel = m.time * 2.7
  for (let a of rocks) {
    let x = ((a.x * 930 + travel * (1.12 - 0.24 * a.y) + 930) % 930) - 85,
      y = 52 + a.y * 335 + curve(x)
    if (Math.abs(y - 221 - curve(x)) < 37 && x > 85 && x < 705) continue
    shard(c, x, y, a.r, a.rot + m.time * 0.012, a.seed)
  }
  let cx = 236 + travel,
    cy = 221 + curve(cx)
  c.save()
  c.beginPath()
  c.setLineDash([9, 8])
  for (let x = 40; x <= 740; x += 10) c.lineTo(x, 221 + curve(x))
  c.lineWidth = 2.3
  c.strokeStyle = '#96f9e3af'
  c.stroke()
  c.restore()
  shard(c, cx, cy, 32, m.time * 0.02 + 1.3, 211)
  ellipse(c, cx, cy, 46, 46, '#6cf1d8', 3)
  for (let x of [-1, 1]) {
    strokeLine(c, cx + 54 * x, cy, cx + 65 * x, cy - 2 * x, teal, 3)
  }
  if (m.time < 5) arrCanvas(c, cx + 61, cy - 10, cx + 116, cy - 17)
  c.restore()
}
function arrCanvas(c, x, y, a, b) {
  strokeLine(c, x, y, a, b, teal, 3)
  c.save()
  c.translate(a, b)
  c.rotate(Math.atan2(b - y, a - x))
  strokeLine(c, -11, -7, 0, 0, teal, 3)
  strokeLine(c, -11, 7, 0, 0, teal, 3)
  c.restore()
}
function paintZoom(c, m) {
  const z = m.v / 100,
    rot = -0.235
  if (z < 1) {
    let scale = 1.24 * Math.exp(z * 1.14)
    c.save()
    c.translate(
      380 - 201 * 1.24 * Math.cos(rot) * (Math.exp(z * 1.14) - 1) - 148 * z,
      218 - 201 * 1.24 * Math.sin(rot) * (Math.exp(z * 1.14) - 1) + 31 * z,
    )
    saturnCanvas(c, 0, 0, scale, 0.32, rot)
    c.restore()
    const x = 380 + 201 * 1.24 * Math.cos(rot) - 148 * z,
      y = 218 + 201 * 1.24 * Math.sin(rot) + 31 * z
    ellipse(c, x, y, 49 + z * 46, 49 + z * 46, '#b7fff8', 2.4)
    if (z < 0.38) mintTarget(c, x, y, 32)
  }
  if (z > 0.52) {
    c.save()
    c.globalAlpha = bound((z - 0.52) / 0.48, 0, 1)
    fieldPaint(c, m)
    c.restore()
  }
}
function coinCanvas(c, x, y, r, v) {
  c.save()
  c.translate(x, y)
  c.scale(r / 145, r / 145)
  const a = (v / 100) * PI,
    stretch = Math.abs(Math.cos(a)),
    th = 20 * Math.sin(a),
    flip = v > 50,
    rx = 145
  // A cylinder, with an edge perpendicular to its two faces.
  const edge = stops(c.createLinearGradient(-145, 0, 145, 0), [
    [0, '#ad6526'],
    [0.25, '#ffda81'],
    [0.54, '#de9042'],
    [0.8, '#a04f26'],
    [1, '#633326'],
  ])
  c.save()
  if (flip) c.scale(1, -1)
  ellipse(c, 0, th / 2, rx, rx * stretch, edge)
  c.fillStyle = edge
  c.fillRect(-rx, -th / 2, rx * 2, th)
  for (let j = 0; j < 68; j++) {
    let t = (j * PI) / 68
    strokeLine(
      c,
      rx * Math.cos(t),
      rx * stretch * Math.sin(t) - th / 2,
      rx * Math.cos(t),
      rx * stretch * Math.sin(t) + th / 2,
      '#73330c6b',
      1.3,
    )
  }
  if (stretch > 0.001) {
    c.translate(0, -th / 2)
    c.scale(1, stretch)
    const metal = stops(c.createLinearGradient(-112, -106, 102, 113), [
      [0, '#fff3b1'],
      [0.19, '#ffe685'],
      [0.48, '#dfa245'],
      [0.72, '#f7ca69'],
      [1, '#b76a2a'],
    ])
    disk(c, 0, 0, 145, metal)
    ellipse(c, 0, 0, 143, 143, '#ffe495', 4)
    ellipse(c, 0, 0, 125, 125, '#965321', 3)
    ellipse(c, 0, 0, 121, 121, '#ffe895', 3)
    for (let j = 0; j < 60; j++) {
      let t = (j * TAU) / 60
      disk(c, 134 * Math.cos(t), 134 * Math.sin(t), 2.3, '#7c3d1b91')
    }
    if (!flip) {
      const s = Array.from({ length: 10 }, (_, i) => {
        const a = (i * PI) / 5 - PI / 2,
          r = i % 2 ? 40 : 92
        return [Math.cos(a) * r, Math.sin(a) * r]
      })
      poly(
        c,
        s.map(([x, y]) => [x, y + 5]),
        '#a05b25',
      )
      for (let i = 0; i < 10; i++)
        poly(
          c,
          [[0, 0], s[i], s[(i + 1) % 10]],
          [
            '#ffe68f',
            '#ffca62',
            '#e09d45',
            '#ffe18e',
            '#cc772b',
            '#efaf44',
            '#ffc365',
            '#ffee9d',
            '#ffd765',
            '#fff4ba',
          ][i],
        )
    } else {
      c.beginPath()
      c.arc(0, 0, 82, -1.27, 1.27, true)
      c.bezierCurveTo(-40, 38, -40, -38, 24, -78)
      c.fillStyle = '#fef1ac'
      c.fill()
      disk(c, 52, 16, 12, '#fff2b1')
      disk(c, 24, -27, 7, '#fff2b1')
    }
  }
  c.restore()
  c.restore()
}
function tilt(v) {
  return Math.sin((50 - v) * 0.0113)
}
function viewPaint(c, m, id) {
  const v = m.v
  if (id === 22) coinCanvas(c, 373, 209, 155, v)
  else {
    saturnCanvas(c, 363, 211, 1.2, tilt(v))
    c.save()
    c.translate(85, 343)
    c.globalAlpha = 0.95
    coinCanvas(c, 0, 0, 42, v)
    c.restore()
  }
  const y = 70 + 2.9 * v
  c.setLineDash([5, 7])
  strokeLine(c, 696, 61, 696, 368, '#91ece683', 3)
  c.setLineDash([])
  for (let j of [70, 215, 360]) disk(c, 696, j, 5, '#9bccc9')
  mintTarget(c, 696, y, 25, 'move')
  if (id === 23 && Math.abs(v - 50) > 12) {
    const x = 363 + 153,
      y = 211
    ellipse(c, x, y, 12, bound(Math.abs(tilt(v)) * 39, 5, 18), '#70eddb', 3)
  }
}
const hstPhoto = new Image()
function photoPaint(c, m) {
  if (!hstPhoto.naturalWidth) return
  const x = 76 + m.v * 4.48,
    so = [0, 323],
    s = 0.785
  for (let j = 0; j < 2; j++) {
    const center = 112 + j * 206,
      cy = j ? 162 + 0.25 * (x - 300) : 169 + 0.303 * (x - 300)
    c.save()
    c.beginPath()
    c.roundRect(16, center - 94, 474, 188, 18)
    c.clip()
    c.fillStyle = 'black'
    c.fillRect(16, center - 94, 474, 188)
    c.drawImage(hstPhoto, 0, so[j] + 42, 600, 240, 16, center - 94, 474, 188)
    const targetX = 16 + x * 0.79,
      targetY = center + (cy - 162) * 0.785
    c.restore()
    c.save()
    c.setLineDash([4, 7])
    strokeLine(c, targetX, targetY, 633, center, '#94feea99', 2)
    c.restore()
    ellipse(c, targetX, targetY, 33, 33, teal, 3.8)
    ellipse(c, targetX, targetY, 37, 37, '#0009', 1.5)
    c.save()
    c.beginPath()
    c.arc(632, center, 89, 0, TAU)
    c.clip()
    c.fillStyle = '#06080c'
    c.fillRect(540, center - 94, 185, 188)
    c.drawImage(hstPhoto, x - 43, cy + so[j] - 43, 86, 86, 543, center - 89, 178, 178)
    c.restore()
    ellipse(c, 632, center, 89, 89, teal, 3.4)
    c.fillStyle = '#000'
    c.fillRect(23, center + 64, 128, 29)
    c.fillStyle = '#23334a'
    c.beginPath()
    c.roundRect(22, center + 53, 124, 36, 13)
    c.fill()
    c.fillStyle = white
    c.font = '850 19px Nunito, sans-serif'
    c.textAlign = 'center'
    c.fillText(j ? T('Mayo 1995', 'May 1995') : T('Dic 1994', 'Dec 1994'), 84, center + 78)
  }
}
function comparePaint(c, m) {
  const second = m.scale / 100
  for (let j = 0; j < 2; j++) {
    let x = 193 + j * 374,
      y = 218
    const span = j ? 270 + second * 100 : 270
    saturnCanvas(c, x, y, span / 523, j ? tilt(m.v) : tilt(9), 0)
    const width = span * 0.5
    for (let u of [-1, 1]) strokeLine(c, x + u * width, 315, x + u * width, 334, '#9bb2cb', 2.5)
    strokeLine(c, x - width, 325, x + width, 325, '#9bb2cb', 2)
    c.fillStyle = j ? teal : white
    c.font = '850 23px Nunito,sans-serif'
    c.textAlign = 'center'
    c.fillText(j ? T('B · Tu vista', 'B · Your view') : T('A · Referencia', 'A · Reference'), x, 91)
  }
  strokeLine(c, 378, 62, 378, 352, '#526686', 1.6)
}
function drawWorld(canvas, m, id) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
  ctx.clearRect(0, 0, W, H)
  skyPaint(ctx, id)
  if (id === 21) paintZoom(ctx, m)
  if (id === 22 || id === 23) viewPaint(ctx, m, id)
  if (id === 24) photoPaint(ctx, m)
  if (id === 25) comparePaint(ctx, m)
}
