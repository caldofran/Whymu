const teal = '#6ee7d6',
  yellow = '#ffd084',
  white = '#eaf3ff',
  ice = '#94bcfb'
const txt = (x, y, t, col = white, sz = 22) =>
  `<text x="${x}" y="${y}" font-family="Nunito, sans-serif" font-size="${sz}" fill="${col}" font-weight="850" text-anchor="middle">${t}</text>`
const elp = (x, y, a, b, col, w = 0, more = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${w ? `stroke="${col}" stroke-width="${w}" fill="none"` : `fill="${col}"`} ${more}/>`
const arr = (x, y, u, v, col = yellow, width = 4) =>
  path(`M${x} ${y}L${u} ${v}`, col, width) +
  `<g transform="translate(${u} ${v})rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})">${path('M-13 -8L0 0 -13 8', col, width)}</g>`
const clip = (id, a, s) =>
  `<defs><clipPath id="${id}">${a}</clipPath></defs><g clip-path="url(#${id})">${s}</g>`
function sun() {
  const id = 's' + serial++
  return svg(
    `<defs><radialGradient id="${id}" cx=".35" cy=".29" r=".74"><stop stop-color="#fffdd5"/><stop offset=".52" stop-color="#ffd263"/><stop offset=".88" stop-color="#ff9238"/><stop offset="1" stop-color="#f36a30"/></radialGradient></defs>` +
      dot(0, 0, 108, '#ffb32a14') +
      dot(0, 0, 98, '#ffbf2e33') +
      dot(0, 0, 89, 'url(#' + id + ')') +
      range(48)
        .map((i) =>
          dot(
            Math.cos(i * 27) * i * 1.72,
            Math.sin(i * 27) * i * 1.72,
            (i % 4) + 0.6,
            i % 2 ? '#fff5b74d' : '#f78a3125',
          ),
        )
        .join(''),
    '-110 -110 220 220',
  )
}
function galaxy() {
  let id = 'galaxy' + serial++
  return svg(
    `<defs><radialGradient id="${id}"><stop stop-color="#fff5c3"/><stop offset=".22" stop-color="#ebc6fc" stop-opacity=".85"/><stop offset="1" stop-color="#9f88ff" stop-opacity="0"/></radialGradient></defs><g transform="rotate(-18) scale(1 .63)">` +
      dot(0, 0, 135, 'url(#' + id + ')') +
      range(4)
        .map((j) =>
          range(102)
            .map((i) => {
              let an = i * 0.032 + (j * Math.PI) / 2,
                rad = i * 1.31 + Math.sin(i * 65 + j) * 8
              return dot(
                Math.cos(an) * rad,
                Math.sin(an) * rad,
                1.1 + ((i * 3 + j) % 5),
                ['#a0caff88', '#80a0ff88', '#f2d4ffba', '#ffe1b4bb'][i % 4],
              )
            })
            .join(''),
        )
        .join('') +
      dot(0, 0, 52, 'url(#' + id + ')') +
      dot(0, 0, 21, 'url(#' + id + ')') +
      '</g>',
    '-152 -109 304 218',
  )
}
function coin(t = 0.85) {
  const v = 77 * t
  return svg(
    elp(0, 12, 78, v + 1, '#bd6b47') +
      path(`M-78 0v12H78V0Z`, '#cb8144') +
      elp(0, 0, 78, v, '#ffce77') +
      elp(0, 0, 66, v * 0.85, '#d68c49', 3) +
      `<g transform="scale(1 ${t})">${path('M0 -46L12 -14 46 -14 19 7 28 40 0 20 -28 40 -19 7 -46 -14 -12 -14Z', '#ffedb2')}</g>`,
    '-100 -91 200 200',
  )
}
function iconArt(a) {
  if (a === 'sun' || a === 'star') return sun()
  if (a === 'galaxy') return galaxy()
  if (a === 'coin') return coin(0.64)
  if (a === 'uranus') return orb('#77eceb', 'cloud')
  if (a === 'mercury') return orb('#ad9585', 'moon')
  if (a === 'scope')
    return svg(
      `<g transform="translate(150 110)rotate(-28)">${path('M0 0h-85', '#7599ff', 38) + path('M5 0h90', '#9cbbe6', 64) + path('M83 -32V32', '#41619e', 16) + path('M-8 -21V21', '#5a70c4', 17) + path('M-86 -19V19', '#f9b16c', 10) + path('M0 -22H75', '#e6fbff', 9) + path('M-25 -60V60', '#c7d5e8', 5) + path('M-25 -42v-38M-25 42v38', '#d79556', 45)} </g>`,
    )
  return art(a)
}
function planet(a, x, y, w) {
  const v = typeof a === 'string' && a.startsWith('<') ? a : iconArt(a)
  return v.replace('<svg ', `<svg x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" `)
}
function renderDiagram(id, B = false, phase = 0) {
  let base = '',
    k = 'cc' + serial++,
    S = T('Sol', 'Sun'),
    M = T('Luna', 'Moon'),
    E = T('Tierra', 'Earth'),
    P = planet
  const beam = (x, y, u, v, w) => path(`M${x} ${y - w}L${u} ${v - w}V${v + w}L${x} ${y + w}Z`, '#fecd6316')
  const sunlit = (x, y, r, a, dark = true) =>
    P(a, x, y, a === 'earth' ? r * 3.67 : r * 2.18) +
    (dark ? path(`M${x} ${y - r}a${r} ${r} 0 0 1 0 ${r * 2}Z`, '#051228ba') : '')
  switch (id) {
    case 'star':
      base =
        P('sun', 145, 175, 236) +
        P('earth', 504, 175, 184) +
        range(8)
          .map((i) => {
            const a = (i * 2 * Math.PI) / 8
            return arr(
              145 + 120 * Math.cos(a),
              175 + 120 * Math.sin(a),
              145 + 150 * Math.cos(a),
              175 + 150 * Math.sin(a),
              yellow,
              3,
            )
          })
          .join('') +
        (B ? beam(238, 175, 495, 175, 48) + arr(302, 175, 436, 175) : '') +
        txt(145, 355, S, yellow) +
        txt(502, 278, E, ice)
      break
    case 'reflection':
      base =
        P('sun', 90, 114, 145) +
        sunlit(488, 114, 69, 'moon') +
        P('earth', 204, 276, 220) +
        arr(169, 114, 399, 114) +
        txt(285, 91, T('Luz del Sol', 'Sunlight'), yellow, 20) +
        (B
          ? arr(435, 164, 282, 248, teal) + txt(436, 265, T('Luz reflejada', 'Reflected light'), teal, 20)
          : '')
      break
    case 'shadow':
      base =
        path('M55 150H124L146 129V231L124 210H55Z', '#728bc5') +
        path('M140 130L541 50V310L140 230Z', '#ffc25727') +
        path('M546 41V319', white, 14) +
        range(5)
          .map((i) =>
            arr(
              149,
              140 + 20 * i,
              B && i > 0 && i < 4 ? 260 : 524,
              180 + (i - 2) * (B && i > 0 && i < 4 ? 27 : 51),
              yellow,
              3,
            ),
          )
          .join('') +
        (B
          ? path('M308 129L540 94V266L308 231Z', '#101a30') +
            P(orb('#ef8254', 'cloud'), 308, 180, 112) +
            path('M546 96V264', '#5c6e8b', 15) +
            txt(429, 188, T('Sombra', 'Shadow'), ice, 21)
          : '')
      break
    case 'day':
    case 'spin':
      base =
        P('sun', 67, 180, 143) +
        range(3)
          .map((i) => arr(150, 127 + i * 52, 234, 127 + i * 52, yellow, 3))
          .join('') +
        dot(387, 174, 128, '#3088d9') +
        range(3)
          .map((i) => elp(387, 174, 35 + i * 31, 128, '#96ccf37d', 2))
          .join('') +
        range(5)
          .map((i) =>
            path(
              'M' +
                (387 - Math.sqrt(128 ** 2 - ((i - 2) * 47) ** 2)) +
                ' ' +
                (80 + i * 47) +
                'H' +
                (387 + Math.sqrt(128 ** 2 - ((i - 2) * 47) ** 2)),
              '#96ccf37d',
              2,
            ),
          )
          .join('') +
        path('M387 46a128 128 0 0 1 0 256Z', '#051228bd') +
        path('M285 228Q387 277 485 228', teal, 3) +
        arr(468, 235, 485, 228, teal, 3) +
        dot(B ? 456 : 318, 173, 19, '#fff6b342') +
        dot(B ? 456 : 318, 173, 10, '#ffc563', 'stroke="white" stroke-width="4"') +
        txt(383, 340, B ? T('Noche', 'Night') : T('Día', 'Day'), B ? ice : yellow)
      break
    case 'orbit':
    case 'motions':
    case 'year':
    case 'axis':
    case 'seasons': {
      const tilt = ['axis', 'seasons'].includes(id),
        motion = id === 'motions',
        x = motion ? 104 : tilt ? (B ? 505 : 95) : id === 'year' ? (B ? 95 : 505) : B ? 505 : 95
      base = elp(300, 178, 205, 107, '#53688d', 2.4, 'stroke-dasharray="6 7"') + P('sun', 300, 178, 143)
      if (!tilt && (!motion || B)) {
        const full = id === 'year' && B
        base +=
          path(
            'M95 178A205 107 0 0 1 505 178' + (full ? 'A205 107 0 0 1 95 178' : ''),
            B || id === 'year' ? teal : '#6288be',
            4,
          ) + arr(318, 71, 346, 74, teal, 3)
      }
      base += P('earth', x, 178, tilt ? 239 : 181)
      if (tilt) {
        const sx = B ? -1 : 1
        base +=
          path('M' + x + ' 112a66 66 0 0 ' + (B ? 1 : 0) + ' 0 132Z', '#07162f9a') +
          range(3)
            .map((i) => arr(300 - 85 * sx, 143 + i * 34, x + 83 * sx, 143 + i * 34, yellow, 3))
            .join('')
      }
      if (tilt)
        base +=
          path(`M${x - 34} 261L${x + 34} 95`, '#f4fcff', 4) +
          txt(x + 41, 81, 'N', B ? white : yellow) +
          txt(x - 39, 285, T('S', 'S'), B ? yellow : white) +
          txt(300, 338, B ? T('Diciembre', 'December') : T('Junio', 'June'), yellow)
      else if (motion && !B)
        base += path('M39 170C39 203 172 208 172 172', teal, 4) + arr(163, 186, 172, 168, teal)
      else if (id === 'year') base += txt(300, 336, B ? T('1 año', '1 year') : T('½ año', '½ year'), teal)
      break
    }
    case 'satellite':
    case 'artificial':
      base =
        elp(300, 175, 218, 122, '#668aba', 2.5, 'stroke-dasharray="8 8"') +
        P('earth', 300, 175, 274) +
        P('moon', B && id === 'satellite' ? 82 : 518, 175, 84) +
        (id === 'artificial' && B ? elp(300, 175, 124, 80, '#8bdedb', 2) + P('iss', 212, 116, 100) : '') +
        txt(300, 344, B && id === 'artificial' ? 'ISS' : id === 'satellite' && !B ? E : M, teal)
      break
    case 'lit':
      base = B
        ? sunlit(300, 178, 128, 'moon') + txt(300, 338, T('Vista desde la Tierra', 'View from Earth'), ice)
        : P('sun', 77, 120, 128) +
          arr(148, 120, 294, 120) +
          sunlit(367, 120, 59, 'moon') +
          P('earth', 367, 285, 175) +
          path('M367 188V224', teal, 2.5, 'stroke-dasharray="6 8"') +
          txt(465, 292, E) +
          txt(476, 126, M)
      break
    case 'phase':
      base = B
        ? P('moon', 498, 168, 173) +
          dot(100, 168, 78, '#101929f5', 'stroke="#526582" stroke-width="2"') +
          sunlit(300, 168, 78, 'moon') +
          arr(191, 169, 208, 169, teal, 3) +
          arr(393, 169, 410, 169, teal, 3) +
          txt(100, 282, T('Nueva', 'New'), ice, 19) +
          txt(300, 282, T('Cuarto creciente', 'First quarter'), ice, 19) +
          txt(496, 282, T('Llena', 'Full'), ice, 19)
        : dot(300, 172, 126, '#101929f5', 'stroke="#425070" stroke-width="2"') +
          txt(300, 340, T('Luna nueva', 'New Moon'), ice)
      break
    case 'solarE':
    case 'lunarE': {
      let l = id === 'lunarE',
        y = B ? 180 : 69
      base =
        P('sun', 75, 180, 149) +
        path('M135 180H575', '#8292af', 2, 'stroke-dasharray="4 8"') +
        (l
          ? path('M286 124H565V236H286Z', '#090e1bcd') +
            sunlit(285, 180, 60, 'earth') +
            sunlit(506, y, 37, 'moon') +
            (B ? dot(506, 180, 37, '#722314ad') : '')
          : sunlit(506, 180, 64, 'earth') +
            path(B ? 'M293 145L507 172V188L293 215Z' : 'M293 35L442 -8H338L293 102Z', '#080e1cc9') +
            sunlit(293, y, 34, 'moon')) +
        txt(75, 288, S, yellow) +
        txt(289, 288, l ? E : M) +
        txt(506, 288, l ? M : E)
      break
    }
    case 'inner':
    case 'ice':
    case 'address': {
      if (id === 'address' && B) {
        base = P('galaxy', 300, 181, 495) + dot(401, 162, 20, 'none', 'stroke="#6ee7d6" stroke-width="3"')
        break
      }
      const list =
        id === 'inner'
          ? ['mercury', 'venus', 'earth', 'mars']
          : id === 'ice'
            ? ['space', 'uranus', 'neptune']
            : ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'space', 'uranus', 'neptune']
      let wide = list.length === 8
      base =
        P('sun', 12, 170, wide ? 70 : 122) +
        list
          .map((a, i) => {
            const x = wide ? 77 + i * 68 : list.length === 4 ? 120 + i * 137 : 147 + i * 179
            return `<g opacity="${!wide && !B && i >= 2 ? 0.29 : 1}">${P(a, x, 170, wide ? (a === 'earth' ? 100 : 65) : a === 'earth' || a === 'space' ? 157 : 102)}${txt(x, wide ? 239 : 270, wide ? String(i + 1) : T({ mercury: 'Mercurio', venus: 'Venus', earth: 'Tierra', mars: 'Marte', space: 'Saturno', uranus: 'Urano', neptune: 'Neptuno' }[a], { mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', space: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' }[a]), a === 'earth' ? teal : white, 20)}</g>`
          })
          .join('') +
        (wide ? arr(213, 52, 213, 117, teal) : '')
      break
    }
    case 'rock':
      base =
        P(B ? 'mars' : 'earth', 300, 113, B ? 166 : 264) +
        clip(
          k,
          `<rect x="84" y="221" width="432" height="100" rx="18"/>`,
          path('M80 224H520V330H80Z', B ? '#ca6743' : '#318cc6') +
            path(
              'M80 261L126 245 192 271 266 256 323 263 451 242 520 254V330H80Z',
              B ? '#9c503a' : '#957754',
            ) +
            range(20)
              .map((i) => dot(100 + i * 21, 271 + ((i * 17) % 51), (i % 6) + 3, '#f5cb9259'))
              .join(''),
        ) +
        txt(300, 303, T('Roca', 'Rock'))
      break
    case 'gas':
      base =
        P(B ? 'space' : 'jupiter', 300, 157, B ? 548 : 270) +
        txt(300, 338, B ? T('Saturno', 'Saturn') : T('Júpiter', 'Jupiter'), yellow)
      break
    case 'scale':
      base =
        P('earth', 137, 150, B ? 39 : 343) +
        P('jupiter', 420, 150, 227) +
        txt(136, 294, E) +
        txt(420, 294, T('Júpiter', 'Jupiter')) +
        (B
          ? range(11)
              .map((i) => dot(326 + 18.8 * i, 320, 8.9, teal))
              .join('')
          : '')
      break
    case 'particles':
      base = B
        ? range(90)
            .map((i) => {
              let x = 34 + ((i * 147.32) % 530),
                y = 96 + Math.sin(i * 97.21) * 45 + ((i * 13) % 129) - x * 0.08
              return `<g transform="translate(${x} ${y})rotate(${i * 44}) scale(${0.25 + ((i * 7) % 11) / 9})">${path('M-12 -1L-5 -14 12 -9 15 3 1 14 -14 10Z', '#9cd9f1') + path('M-12 -1L-5 -14 12 -9 5 0Z', '#e7faff') + path('M5 0L15 3 1 14Z', '#5591ca')}</g>`
            })
            .join('') + txt(300, 327, T('Fragmentos de hielo', 'Ice fragments'), ice)
        : P('space', 300, 180, 558) + elp(499, 125, 32, 32, teal, 4)
      break
    case 'perspective':
      base = P(coin(B ? 0.04 : 1), 300, 180, 339)
      break
    case 'edge':
      base = P(sat(phase === 3 ? 0 : B ? 0.16 : 0.4, 0), 300, 178, 573)
      break
    case 'test':
      base =
        P(sat(0.36, 0), 137, 174, 247) +
        arr(270, 174, 314, 174, teal) +
        P(sat(B ? 0.07 : 0.36, 0), 456, 174, B ? 247 : 294)
      break
    case 'lightBucket':
      base =
        range(7)
          .map((i) => arr(80, 76 + i * 34, Math.abs(i - 3) < (B ? 4 : 2) ? 498 : 311, 76 + i * 34, yellow, 3))
          .join('') +
        path(B ? 'M331 36V53M331 310V328' : 'M331 36V120M331 237V328', ice, 18) +
        path('M528 35V326', '#506488', 12)
      break
    case 'distance':
      base =
        `<rect x="95" y="27" width="410" height="304" rx="24" stroke="#7993bb" stroke-width="2" fill="none"/>` +
        P(orb('#f89355', 'cloud'), 300, 180, B ? 67 : 246)
      break
    case 'milky':
      base =
        P('galaxy', 300, 180, B ? 472 : 726) +
        elp(300 + (B ? 96 : 147), 180 - (B ? 18 : 28), 17, 17, teal, 3) +
        arr(514, 56, 300 + (B ? 114 : 165), 136, teal, 3) +
        txt(541, 54, S, teal)
      break
  }
  return svg(base, '0 0 600 360')
}
