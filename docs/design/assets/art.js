let serial = 0
const range = (n) => Array.from({ length: n }, (_, i) => i),
  svg = (body, view = '0 0 320 210') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" aria-hidden="true">${body}</svg>`
const path = (d, c, w = 0, more = '') =>
  `<path d="${d}" ${w ? `stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"` : `fill="${c}"`} ${more}/>`
const dot = (x, y, r, c, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`
function sat(z = 0.32, rotation = -14) {
  let k = 'sp' + serial++
  let ring = (rear) =>
    z
      ? `<g transform="scale(1 ${z * (rear ? -1 : 1)})">` +
        [
          [101, 110, '#987663'],
          [112, 120, '#bd956c'],
          [121, 137, '#e5b983'],
          [138, 143, '#ffe0ab'],
          [144, 147, '#f6c784'],
          [152, 166, '#e9b377'],
          [167, 169, '#fff0c1'],
          [172, 173, '#b49575'],
        ]
          .map(([i, j, c]) => path(`M${i} 0 A${i} ${i} 0 0 1 -${i} 0H-${j} A${j} ${j} 0 0 0 ${j} 0Z`, c))
          .join('') +
        '</g>'
      : ''
  return svg(
    `<defs><clipPath id="${k}"><ellipse rx="79" ry="73"/></clipPath><radialGradient id="${k}s" cx=".28" cy=".2" r=".85"><stop stop-color="#fff5da" stop-opacity=".54"/><stop offset=".46" stop-color="#ffdca6" stop-opacity=".12"/><stop offset=".8" stop-color="#982b22" stop-opacity=".29"/><stop offset="1" stop-color="#2c1f3a" stop-opacity=".86"/></radialGradient></defs><g transform="rotate(${rotation})">${ring(true)}<g clip-path="url(#${k})">${[
      '#da9454',
      '#fdc883',
      '#e4a462',
      '#ffce8b',
      '#ecac6c',
      '#ffda99',
      '#ffdfa0',
      '#f5b879',
      '#ffbf7f',
      '#f0996c',
      '#ffbb77',
      '#cd7656',
      '#e98757',
      '#ae614f',
    ]
      .map((c, i) => {
        let y = [-90, -57, -54, -44, -35, -30, -12, 6, 10, 26, 34, 41, 46, 57][i]
        return path(`M-81 ${y} Q0 ${y + z * 145} 81 ${y}V90H-81Z`, c)
      })
      .join(
        '',
      )}<rect x="-81" y="-81" width="162" height="162" fill="url(#${k}s)"/></g>${z ? ring(false) : path('M-174 0H174', '#ffe7ab', 1.8)}</g>`,
    '-181 -103 362 206',
  )
}
function orb(c = '#79aeff', kind = '') {
  let k = 'p' + serial++
  return svg(
    `<defs><radialGradient id="${k}" cx=".28" cy=".22" r=".83"><stop stop-color="#fff8d9" stop-opacity=".52"/><stop offset=".51" stop-color="#fff" stop-opacity=".03"/><stop offset=".84" stop-color="#22203e" stop-opacity=".37"/><stop offset="1" stop-color="#110d27" stop-opacity=".9"/></radialGradient><clipPath id="${k}c"><circle r="91"/></clipPath></defs><g clip-path="url(#${k}c)" transform="rotate(-12)">${dot(0, 0, 92, c)}${
      kind === 'moon'
        ? range(23)
            .map((i) =>
              dot(
                Math.sin(i * 84) * 80,
                Math.cos(i * 13.7) * 76,
                3 + (i % 12),
                '#45466041',
                'stroke="#efe7cd39" stroke-width="1"',
              ),
            )
            .join('')
        : range(12)
            .map((i) =>
              path(
                `M-110 ${-80 + i * 14}q110 16 220 0`,
                kind === 'cloud' ? '#ffebc42c' : i % 2 ? '#ffffff35' : '#56204129',
                3 + ((i * 5) % 12),
              ),
            )
            .join('')
    }${dot(0, 0, 92, 'url(#' + k + ')')}</g>`,
    '-100 -100 200 200',
  )
}
function station() {
  return svg(
    `<g transform="rotate(-20 160 105)"><rect x="28" y="100" width="264" height="10" rx="4" fill="#c6d6e4"/>${[
      40, 66, 100, 126, 185, 211, 245, 271,
    ]
      .map((x, i) =>
        [0, 1]
          .map(
            (t) =>
              `<g transform="translate(${x} ${t ? 115 : 23})"><rect width="19" height="72" rx="2" fill="#ffb04e"/>${range(
                10,
              )
                .map((y) => path('M2 ' + (3 + 7 * y) + 'h15', '#8c4840', 5))
                .join('')}${path('M9 0v72', '#ffcb75', 2)}</g>`,
          )
          .join(''),
      )
      .join(
        '',
      )}${path('M162 52v85 M142 85h38 M153 128h21', '#7593ba', 17)}${path('M159 52v85 M142 82h38 M153 125h21', '#d1e4f2', 10)}${dot(160, 105, 14, '#5d85be', 'stroke="#e8f4ff" stroke-width="4"')}</g>`,
  )
}
function symbol(id, col = '#7bdbfc') {
  let i = icons[id]
  if (!i) console.error('icon', id)
  return svg(
    `<g stroke="${col}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45" transform="translate(80 24) scale(6.6)">${i}</g>`,
  )
}
function art(id) {
  return (
    {
      space: () => sat(),
      moon: () => orb('#c4bfd0', 'moon'),
      mars: () => orb('#db7656', 'moon'),
      neptune: () => orb('#387ae4'),
      jupiter: () => orb('#eab180'),
      venus: () => orb('#f6c079', 'cloud'),
      iss: station,
      bird: () => bird,
      star: () => symbol('Star', '#ffd16f'),
      medal: () => symbol('Medal', '#ffba64'),
      magnet: () => symbol('Magnet', '#ff9b94'),
      dna: () => symbol('Dna', '#9ac2ff'),
      numbers: () => symbol('Shapes', '#ecadff'),
      rocks: () => symbol('Mountain', '#f0b281'),
      energy: () => symbol('Zap', '#f8df7c'),
      animals: () => symbol('Shell', '#68e1ce'),
    }[id]?.() || plate(id)
  )
}
const pic = (id, w = 120, h = 85, more = '') =>
  `<div class="pic ${more}" style="width:${w}px;height:${h}px">${id.startsWith('<') ? id : art(id)}</div>`
function stars(seed = 38) {
  return `<span class="stars">${range(seed)
    .map(
      (i) =>
        `<i style="left:${(i * 179.34 + 14) % 99}%;top:${(i * i * 39.13 + 7) % 96}%;opacity:${0.22 + (i % 6) * 0.09};width:${i % 4 ? 2 : 4}px;height:${i % 4 ? 2 : 4}px"></i>`,
    )
    .join('')}</span>`
}
