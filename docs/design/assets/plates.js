// Original editorial illustrations for Laboratorio. No fonts or external resources.
let nextPlate = 0
function plate(id) {
  const name = 'whymuIllustration' + ++nextPlate + '-'
  let defs = ''
  const paint = (key, colors, points = 'x1="0%" y1="0%" x2="75%" y2="100%"') => {
    defs +=
      '<linearGradient id="' +
      name +
      key +
      '" ' +
      points +
      '>' +
      colors
        .map((color, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + color + '"/>')
        .join('') +
      '</linearGradient>'
    return 'url(#' + name + key + ')'
  }
  const clip = (key, shape, art) => {
    defs += '<clipPath id="' + name + key + '">' + shape + '</clipPath>'
    return '<g clip-path="url(#' + name + key + ')">' + art + '</g>'
  }
  const p = (d, fill, opacity = 1) => '<path d="' + d + '" fill="' + fill + '" opacity="' + opacity + '"/>'
  const line = (d, stroke, w = 2, opacity = 1) =>
    '<path d="' +
    d +
    '" fill="none" stroke="' +
    stroke +
    '" stroke-width="' +
    w +
    '" opacity="' +
    opacity +
    '"/>'
  const oval = (cx, cy, rx, ry, fill, opacity = 1) =>
    '<ellipse cx="' +
    cx +
    '" cy="' +
    cy +
    '" rx="' +
    rx +
    '" ry="' +
    ry +
    '" fill="' +
    fill +
    '" opacity="' +
    opacity +
    '"/>'
  const dot = (x, y, r, f, a = 1) => oval(x, y, r, r, f, a)
  const g = (t, s) => '<g transform="' + t + '">' + s + '</g>'
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const ice = '#eafffa',
    mint = '#68e4d3',
    teal = '#168d9f',
    ink = '#192a58',
    ocean = '#2757a5',
    blue = '#5081ff',
    indigo = '#4f55c2',
    violet = '#a699ff',
    honey = '#ffba61',
    sun = '#ffe096',
    coral = '#ff785f'
  const a = []
  switch (id) {
    case 'body': {
      const flesh = paint('skin', ['#ffdcac', '#ffaf73', '#d56a52'])
      const muscle = paint('muscle', ['#ffc085', '#ff7352', '#c33750'])
      const flex = paint('flex', ['#ff9770', '#ef4d4a', '#a9284b'])
      a.push(
        // Shoulder, elbow and the flexed arm's outer contour.
        p(
          'M33 127C26 104 33 78 52 67C76 53 98 68 112 86C135 87 160 110 178 121C178 95 194 83 208 62L205 40Q203 33 210 30L241 17Q251 13 256 21L277 50Q282 58 276 64L256 83C244 105 232 147 214 176Q207 192 189 191C159 186 112 168 84 163Q44 159 33 127Z',
          flesh,
        ),
        p(
          'M47 141C72 161 104 153 139 163Q177 178 196 179Q209 177 224 147Q210 191 193 191C175 194 126 170 86 165Q60 161 47 141',
          '#a73f45',
          0.65,
        ),
        p('M34 120Q32 86 57 74Q83 60 105 88Q91 95 96 114C100 132 89 144 72 147Q39 144 34 120', muscle),
        p('M44 132C70 146 71 91 96 85C67 83 58 109 44 132', '#ffb478', 0.75),
        p('M74 151Q95 139 97 120Q118 153 178 168L188 181Q160 169 111 161Z', flex),
        p(
          'M87 129C90 106 103 88 125 95C146 99 151 118 176 129L197 127Q186 144 166 149C125 159 100 136 87 129',
          muscle,
        ),
        p('M92 124Q123 148 156 143Q137 152 114 142Q92 136 92 124', '#be3548'),
        line(
          'M99 117Q129 92 163 128M99 125Q120 129 135 137M105 121Q130 113 155 130M117 153L161 167',
          '#ffe3b1',
          2,
          0.6,
        ),
        // The narrow cream bands are tendons at the wrist and elbow.
        p('M150 154Q188 146 191 121L229 81L210 161Q193 177 184 169L174 158Z', '#ffe8c9'),
        p('M181 144C177 116 189 96 212 71L229 81Q211 136 181 144', muscle),
        p('M185 160C210 134 206 112 230 84L246 86C224 105 235 146 197 169Z', flex),
        p('M210 159Q223 128 246 89Q230 144 210 159', '#ffc590'),
        line('M192 133L219 86M201 148L232 94M207 149L227 116', '#ffe8c9', 2.4, 0.74),
        p('M208 65L207 43L232 33L260 67L250 81Q229 88 208 65', '#da704e'),
        p('M213 33L244 19Q251 16 255 22L274 48Q281 57 270 63L248 73Q240 76 235 69Z', flesh),
        line(
          'M236 24L260 57Q265 64 271 62M225 29L249 61Q253 68 259 67M215 36L238 66Q243 73 250 72',
          '#bc5641',
          2.6,
          0.8,
        ),
        p('M208 61Q204 46 210 40L234 38Q241 39 239 47Q238 53 222 55L230 66Q221 77 208 61', flesh),
        line('M210 41L232 39M249 21L267 44M44 93Q60 67 83 77', '#fff2c8', 3, 0.85),
      )
      break
    }
    case 'earth': {
      const sea = paint('sea', ['#6adeff', '#2c8ae1', '#293fa1', '#29256a'])
      const grass = paint('grass', ['#cff891', '#60d897', '#259d91'])
      const orbit = 'M39 158C1 124 257 4 282 53C303 91 57 188 39 158Z'
      a.push(
        dot(160, 105, 92, '#35beff', 0.13),
        dot(160, 105, 89, '#76e4fd'),
        dot(160, 106, 87, sea),
        clip(
          'globe',
          dot(160, 106, 87, ice),
          p('M66 70L82 57L95 58L100 73L111 73L106 89L96 98L104 110L87 106L81 97L70 96Z', grass) +
            p('M88 109L104 113L110 124L126 130L116 147L109 157L103 169L96 170L91 151L79 134L72 111Z', grass) +
            p('M111 22L138 21L145 32L137 35L133 48L120 52L119 43L109 37Z', ice) +
            p(
              'M149 62L159 58L162 48L177 38L192 45L204 38L213 45L240 50L254 57L264 100L241 113L224 98L221 104L214 116L206 99L196 97L199 106L186 112L174 90L169 84L161 84L155 76L146 77L143 68L152 67L157 62Z',
              grass,
            ) +
            p(
              'M146 83L164 85L169 91L180 92L189 111L200 110L194 120L187 126L186 142L180 149L174 163L163 168L159 151L155 141L155 126L147 119L135 120L125 109L128 98Z',
              grass,
            ) +
            p(
              'M191 138L196 132L194 146L189 149Z M140 62L143 54L146 62Z M136 60L137 55L139 59Z M217 153L235 143L234 164L217 163Z',
              mint,
            ) +
            p('M130 198Q136 182 151 185L164 181L176 186L202 175L203 198Z', ice) +
            p('M91 46Q133 18 178 28L205 25L158 11L114 13Z', ice) +
            p('M89 143C139 196 245 118 222 48Q282 78 246 177L177 218L101 187Z', '#202579', 0.27) +
            p('M88 73C98 43 118 32 158 29Q113 48 110 96Q96 108 88 73', ice, 0.14) +
            line(
              'M86 89Q98 78 119 79M116 69L129 67M181 51Q200 46 212 54M203 61L227 66M197 128Q211 125 231 130M116 148Q132 152 143 149',
              ice,
              5,
              0.9,
            ) +
            line('M103 89L115 86M180 96L202 95M189 135L210 136M113 159L134 161', ice, 2.4, 0.9),
        ),
      )
      break
    }
    case 'light': {
      const glass = paint('glass', ['#abf9ff', '#6298fe', '#3447ab'])
      const beam = paint('beam', ['#ffffff', '#d8fcff', '#ffffff'])
      a.push(
        p('M17 56L109 103V122L17 83Z', ice, 0.09),
        p('M80 180L148 25L173 17L242 166L214 180Z', glass),
        p('M80 180L148 25L214 180Z', '#283684'),
        p('M80 180L148 25L149 135Z', '#497ada'),
        p('M148 25L173 17L242 166L214 180Z', '#7aabff', 0.46),
        p('M80 180L149 135L214 180Z', '#3563cd'),
        p('M97 170L145 54L121 155Z', ice, 0.23),
        p('M156 30L172 24L223 135Z', ice, 0.32),
        p('M17 66L110 105L105 118L17 79Z', beam),
        p('M110 105L181 101L191 125L105 118Z', ice, 0.87),
        times(7, (i) => {
          const x = 181 + i * 1.52,
            y = 100 + i * 3.5
          return p(
            'M' + x + ' ' + y + ' L302 ' + (102 + i * 11) + ' v11.5 L' + (x + 1.6) + ' ' + (y + 3.8) + 'Z',
            [coral, '#ff9947', '#ffdb62', '#73dc7a', '#4cdeea', blue, '#a177ff'][i],
          )
        }),
        line('M80 180L148 25L214 180L80 180M148 25L173 17L242 166L214 180', ice, 2.4, 0.84),
        line('M27 72L103 105M118 109L166 107', ice, 2.3),
        dot(108, 111, 10, ice, 0.35),
        dot(108, 111, 5, ice),
        line('M110 94L105 126M98 116L118 105', ice, 1.8),
        line('M227 61L227 77M219 69L235 69M77 37V47M72 42H82', mint, 2.5),
        dot(53, 139, 3.8, honey),
      )
      break
    }
    case 'plants': {
      const leaf = paint('leaf', ['#e0ff88', '#7ee095', '#1cac9a'])
      const soil = paint('soil', ['#d88656', '#955046', '#522f4d'])
      a.push(
        p(
          'M72 144Q109 120 150 130Q180 123 217 137L247 146Q224 165 205 166Q188 195 152 197Q119 195 106 174Q84 172 72 144',
          soil,
        ),
        p('M72 144Q99 127 129 131L149 124Q190 114 214 134L247 146Q204 154 162 150Q121 156 72 144', '#df9a68'),
        oval(160, 139, 37, 8, '#b9644c'),
        line(
          'M161 139Q153 152 163 160T154 188M157 151L133 164L126 171M159 156L183 151L200 158M163 164L184 174M158 174L147 176L142 182',
          '#ffdf9a',
          3,
        ),
        line(
          'M161 142C167 111 149 79 120 70M159 116C165 97 185 85 194 82M158 106Q168 72 166 53',
          '#43c592',
          8,
        ),
        line('M158 139Q160 109 148 97M164 95L179 84', '#cbef83', 2.4),
        p('M146 91C92 105 85 72 47 44C102 35 140 41 146 91', leaf),
        p('M47 44Q104 56 146 91C92 105 85 72 47 44', '#279d89'),
        line('M68 51Q107 62 146 91M114 70L110 55M107 67L91 70', '#acf291', 2.4),
        p('M174 95C181 45 235 47 276 55C241 74 251 114 174 95', leaf),
        p('M174 95Q215 68 276 55C241 74 251 114 174 95', '#159b88'),
        line('M174 95Q207 72 250 62M205 78L210 65M219 73L239 78', '#c5f58a', 2.5),
        p('M166 64Q142 37 184 10Q197 51 166 64', leaf),
        line('M166 64Q170 44 179 28', '#2fafa0', 2.5),
        p('M73 87Q95 117 74 119Q56 117 73 87', mint),
        line('M69 104Q65 110 69 113', ice, 2.7),
        dot(236, 120, 5, '#5ad6db'),
        dot(222, 112, 2.4, ice),
        dot(105, 144, 5, '#ffbf77'),
        dot(114, 155, 3.4, '#894547'),
        dot(206, 139, 5, '#ffcb8c'),
        dot(183, 184, 3, honey),
      )
      break
    }
    case 'ocean': {
      const dome = paint('dome', ['#adffff', '#46c4ea', '#5661db', '#7953bf'])
      const frill = paint('frill', ['#caeaff', '#a490ff', '#624bc6'])
      a.push(
        g(
          'rotate(-13 160 105)',
          line(
            'M96 93C95 114 120 126 86 144Q66 156 80 176M140 103C118 148 159 168 119 188M217 79C211 110 246 111 221 136S226 166 230 176M192 87C177 105 211 135 192 147S168 168 183 193',
            mint,
            3,
            0.8,
          ) +
            line(
              'M82 89C66 146 112 121 101 162Q92 181 98 188M233 88C219 107 260 121 235 150M156 94Q132 133 157 164Q168 179 151 200',
              violet,
              2.8,
            ) +
            oval(160, 88, 83, 27, '#403297') +
            p('M108 87Q110 103 124 120T118 152Q106 165 119 173Q93 167 105 148T107 118Q96 100 108 87', frill) +
            p(
              'M143 79C128 116 171 121 142 154Q128 170 142 185Q113 166 134 147C158 124 113 115 125 82',
              dome,
            ) +
            p(
              'M161 87C207 117 152 133 179 160Q201 179 194 188Q194 178 165 168C134 152 183 111 149 100',
              frill,
            ) +
            p('M184 78C211 95 169 120 204 141Q215 149 209 168Q230 144 208 132Q192 123 207 105L220 81', dome) +
            p(
              'M77 90C77 42 113 15 160 15C207 15 246 53 243 92Q240 105 221 98Q206 115 190 104Q168 125 146 107Q123 118 105 100Q81 107 77 90',
              dome,
            ) +
            p('M77 90Q94 39 149 20Q114 48 105 100Q82 109 77 90', ice, 0.18) +
            p('M160 15Q210 26 221 98Q210 114 190 104Q196 53 160 15', ink, 0.19) +
            p(
              'M77 90Q154 59 243 92Q240 105 221 98Q206 115 190 104Q168 125 146 107Q123 118 105 100Q81 107 77 90',
              indigo,
              0.72,
            ) +
            line(
              'M80 94Q88 104 105 100Q123 118 146 107Q169 124 190 104Q206 115 221 98Q236 105 242 95',
              mint,
              4,
            ) +
            line(
              'M104 85Q111 43 152 23M145 90Q138 53 158 24M192 88Q191 51 166 24M221 84Q212 46 176 27',
              ice,
              2,
              0.44,
            ) +
            line('M106 52Q121 30 153 25', ice, 6, 0.83) +
            times(12, (i) => dot(94 + i * 12, 94 - 9 * Math.sin(i * 0.27), 2 + (i % 3) * 0.7, '#dfaaff')),
        ),
        dot(52, 119, 6, mint),
        dot(39, 93, 3, ice),
        dot(259, 74, 7, teal),
        dot(257, 72, 2, ice),
        dot(268, 50, 4, mint),
      )
      break
    }
    case 'micro': {
      const arm = paint('arm', ['#a1f2eb', '#46bcd0', '#3154b4'])
      const metal = paint('metal', ['#fffbd9', '#aacde8', '#637ac3'])
      a.push(
        p('M176 44C270 42 277 151 217 176L178 172C255 147 232 69 176 74Z', indigo),
        p('M171 41C263 39 268 146 207 174H167C238 143 226 70 171 71Z', arm),
        line('M181 46Q221 48 235 85', ice, 3, 0.8),
        p('M73 190L86 177L181 166H220L249 179L249 192Z', '#344291'),
        p('M73 184Q74 169 105 165L189 164Q220 161 239 184Z', arm),
        p('M73 184H239V193H73Z', '#536cce'),
        g(
          'translate(0 5) rotate(28 154 66)',
          p('M137 12H171V101H137Z', metal) +
            p('M128 25H180V92H128Z', arm) +
            p('M163 25H180V92H163Z', ocean, 0.72) +
            p('M131 7H177V20H131Z', blue) +
            p('M165 7H177V20H165Z', indigo) +
            line('M137 34V82', ice, 4) +
            p('M121 90H187V102H121Z', '#324284') +
            p('M123 102H137V116H123ZM145 102H163V126H145ZM171 102H185V115H171Z', metal) +
            p('M123 111H137V116H123ZM145 116H163V123H145ZM171 110H185V115H171Z', honey),
        ),
        p('M77 130H187V142H77Z', '#4954b5'),
        line('M76 129H185', blue, 5),
        line('M91 125H134', mint, 3),
        dot(107, 121, 4, coral),
        p('M104 141L94 160H129L118 141Z', '#8ffdf2', 0.24),
        p('M93 161Q111 143 130 161V166H93Z', metal),
        dot(183, 64, 23, '#31549f'),
        dot(180, 63, 20, '#fb984d'),
        dot(179, 61, 15, sun),
        dot(180, 62, 7, '#e68a48'),
        line('M168 56Q172 48 180 49', ice, 3),
        dot(216, 141, 16, '#30428c'),
        dot(214, 139, 12, honey),
        dot(214, 139, 6, sun),
      )
      break
    }
    case 'chem': {
      const liquid = paint('liquid', ['#b5f582', '#34dab4', '#0a92a0'])
      const flask = 'M130 27H190V85L249 164Q263 189 231 191H89Q57 189 71 164L130 85Z'
      a.push(
        g(
          'rotate(11 160 110)',
          p(flask, '#4e8bd0', 0.46) +
            p('M130 27H190V46H130Z', '#243b90', 0.7) +
            p('M174 32H190V85L249 164Q263 189 231 191H214L176 90Z', blue, 0.45) +
            clip(
              'fill',
              p(flask, ice),
              p('M58 148Q99 125 149 124T262 107L270 205H52Z', liquid) +
                p('M58 148Q99 125 149 124T262 107Q210 134 153 132T58 148', '#b7fdcb') +
                dot(134, 157, 8, '#94fbe2') +
                dot(125, 145, 3, ice) +
                dot(165, 147, 4, mint) +
                dot(193, 170, 7, '#93ffd3') +
                line('M89 164L102 146M134 83L139 75', ice, 6, 0.47),
            ) +
            line(flask, '#a1edff', 5) +
            line('M142 49V86L117 120', ice, 5, 0.9) +
            p('M124 19H196Q202 19 202 26Q202 34 196 34H124Q118 34 118 26Q118 19 124 19', '#83d5ed') +
            line('M125 23H180', ice, 4) +
            line('M209 128H195M221 144H201M231 160H217', ice, 3.8) +
            dot(169, 107, 9, '#94ffe9') +
            dot(166, 104, 3, ice) +
            dot(150, 90, 4, mint),
        ),
        dot(122, 54, 10, honey),
        dot(119, 51, 3, ice),
        dot(103, 21, 4, mint),
        dot(218, 55, 6, mint),
        line('M252 79V97M243 88H261M62 88V100M56 94H68', sun, 3),
      )
      break
    }
    case 'engineering': {
      const wheel = (x, y, n, angle, light, base, shade) => {
        const r = n * 5.4
        const pt = (j, k) =>
          [Math.cos((j * 2 * Math.PI) / n) * k, Math.sin((j * 2 * Math.PI) / n) * k]
            .map((v) => v.toFixed(2))
            .join(' ')
        const teeth =
          'M' +
          times(
            n,
            (i) =>
              [
                pt(i - 0.41, r - 7),
                pt(i - 0.23, r - 5),
                pt(i - 0.16, r + 7),
                pt(i + 0.16, r + 7),
                pt(i + 0.23, r - 5),
                pt(i + 0.41, r - 7),
              ].join(' ') + ' ',
          ) +
          'Z'
        const holes = times(5, (i) =>
          g(
            'rotate(' + 72 * i + ')',
            p(
              'M' +
                pt(-n * 0.062, r * 0.38) +
                'L' +
                pt(-n * 0.074, r * 0.66) +
                ' A' +
                r * 0.66 +
                ' ' +
                r * 0.66 +
                ' 0 0 1 ' +
                pt(n * 0.074, r * 0.66) +
                ' L' +
                pt(n * 0.062, r * 0.38) +
                'Z',
              ink,
            ),
          ),
        )
        return g(
          'translate(' + x + ' ' + y + ') rotate(' + angle + ')',
          p(teeth, base) +
            dot(0, 0, r * 0.78, shade) +
            dot(-1, -2, r * 0.75, light) +
            dot(0, 0, r * 0.72, base) +
            holes +
            dot(0, 0, r * 0.32, shade) +
            dot(0, -2, r * 0.29, light) +
            dot(0, -1, r * 0.24, base) +
            dot(0, 0, r * 0.15, ink) +
            times(n, (i) => line('M' + pt(i - 0.12, r + 4) + ' L' + pt(i + 0.12, r + 4), light, 2.4, 0.74)),
        )
      }
      a.push(
        wheel(114, 122, 13, -29, ice, paint('gear', [mint, '#329fd3', '#4451bd']), ocean),
        wheel(220, 65, 9, 171, '#fff6b8', paint('small', [sun, honey, coral]), '#bb4a4b'),
        line('M74 39Q106 23 141 35L133 24M141 35L130 41', mint, 3),
        line('M216 135Q247 135 269 111L267 125M269 111L255 113', honey, 3),
      )
      break
    }
    case 'sound': {
      const steel = paint('steel', ['#ffffcd', '#ffcc70', '#ed8051'])
      const fork =
        'M117 25A10 10 0 0 1 137 25V99A23 23 0 0 0 183 99V25A10 10 0 0 1 203 25V99Q203 131 170 142V187A10 10 0 0 1 150 187V142Q117 131 117 99Z'
      a.push(
        p(fork, '#c7524b'),
        g('translate(-4 -3)', p(fork, steel)),
        line('M119 28V94Q119 113 133 124M185 26V99M152 146V182', ice, 4, 0.85),
        line('M127 23V94M193 23V98M160 146V191', '#ffae60', 3.3, 0.86),
        times(4, (i) => {
          const x = 88 - i * 14,
            y = 50 - i * 9,
            dx = 10 + i * 5,
            h = 32 + i * 18
          const arc = 'M' + x + ' ' + y + 'q-' + dx + ' ' + h / 2 + ' 0 ' + h
          return (
            line(arc, [mint, '#49bfd7', blue, indigo][i], 7 - i * 0.5) +
            g('translate(316 0) scale(-1 1)', line(arc, [mint, '#49bfd7', blue, indigo][i], 7 - i * 0.5))
          )
        }),
        line('M105 34V85M212 34V85', honey, 2.3, 0.45),
        dot(93, 143, 4, mint),
        dot(225, 144, 3, honey),
        dot(240, 130, 5, mint),
      )
      break
    }
    case 'prehistory': {
      const shell = paint('shell', ['#ffe7a0', '#fda452', '#c35149'])
      const pt = (t, s = 1, shift = 0) => {
        const r = 109 * Math.exp(0.17 * t) * s
        return [151 + r * Math.cos(t + 0.53 + shift), 111 + r * Math.sin(t + 0.53 + shift)]
          .map((n) => n.toFixed(2))
          .join(' ')
      }
      const ratio = Math.exp(-0.17 * 2 * Math.PI)
      const curve = (t, n, step, s) => times(n, (i) => pt(t + i * step, s) + ' ')
      a.push(
        p('M' + curve(0, 320, -0.06, 1) + 'L' + curve(-19.14, 320, 0.06, ratio) + 'Z', shell),
        dot(151, 111, 6, '#a64842'),
        times(69, (i) => {
          const t = -i * 0.268
          const d = 'M' + pt(t, ratio) + 'Q' + pt(t, 0.49, 0.19) + ' ' + pt(t, 0.73, 0.11) + ' T' + pt(t, 1)
          return (
            line(d, '#a34844', Math.max(0.7, 6 * Math.exp(0.17 * t)), 0.75) +
            line(
              'M' +
                pt(t, 0.48, -0.012) +
                'Q' +
                pt(t, 0.59, 0.13) +
                ' ' +
                pt(t, 0.76, 0.063) +
                ' T' +
                pt(t, 0.96, -0.042),
              '#fff4c4',
              Math.max(0.42, 4.2 * Math.exp(0.17 * t)),
              0.65,
            ) +
            line(
              'M' + pt(t, 0.58, -0.025) + ' Q' + pt(t, 0.8, -0.012) + ' ' + pt(t, 0.97, -0.17),
              '#aa4b48',
              Math.max(0.25, 1.8 * Math.exp(0.17 * t)),
              0.45,
            ) +
            dot(...pt(t, 0.89, -0.061).split(' '), Math.max(0.55, 4 * Math.exp(0.17 * t)), sun)
          )
        }),
        p('M' + curve(0, 320, -0.06, 0.47) + 'L' + curve(-19.14, 320, 0.06, ratio) + 'Z', '#7e3244', 0.51),
        line('M' + curve(0, 320, -0.06, 1), '#ffdf97', 2.2),
        line('M' + curve(-1.28, 56, -0.041, 0.992), '#fff9d1', 4),
        g(
          'translate(214 148) rotate(29)',
          oval(0, 0, 38, 12, '#ffc075') +
            oval(0, 1, 33, 9, '#984242') +
            oval(1, 3, 28, 6, '#642f49') +
            line('M-29 5Q-11 13 19 10', '#ffe8a6', 3),
        ),
        p('M45 145L54 136L64 148L58 159L47 157Z', teal),
        p('M45 145L53 150L54 136L64 148L53 150Z', mint),
        dot(81, 174, 4, honey),
        dot(68, 173, 2, mint),
        dot(224, 32, 5, honey),
      )
      break
    }
    case 'weather': {
      const storm = paint('cloud', ['#f3ffff', '#a5eaff', '#6791f7', '#4947ae'])
      const bolt = paint('bolt', ['#fff5b0', '#ffcc55', '#ff8a4c'])
      a.push(
        times(5, (i) => line('M' + (88 + i * 40) + ' 114l-22 44', i % 2 ? blue : teal, 7)),
        p('M83 125C28 125 24 61 74 53Q95 48 109 62C128 1 211 12 226 64C273 53 302 121 244 126Z', indigo),
        p(
          'M80 119C28 120 30 55 75 54Q95 50 108 62C107 18 174-5 205 33Q218 45 217 65C263 43 296 109 250 120Q235 125 213 121Z',
          storm,
        ),
        dot(119, 85, 42, '#94cffc'),
        p(
          'M74 118C45 112 39 85 60 65Q52 91 79 92C96 78 124 78 145 100Q168 72 202 87Q219 69 230 73C269 77 264 114 242 120Z',
          '#6389e8',
        ),
        p('M99 48Q128 28 148 54T163 90Q147 66 120 67Q90 66 78 83Q79 60 99 48', '#bae9ff'),
        line('M118 40Q136 15 163 19M60 66Q68 58 79 59M225 68Q244 61 255 75', ice, 5, 0.9),
        p('M153 98L201 98L173 135L196 135L132 202L147 158L119 158Z', '#d26547'),
        p('M151 94H196L164 132H190L132 202L144 153H116Z', bolt),
        p('M151 94H174L130 149H116Z', '#fff4ba'),
        line('M82 124L68 151M104 146L92 170M217 131L200 165M241 147L230 171', mint, 6.6),
        line('M87 180L83 188M194 178L190 186', blue, 5),
      )
      break
    }
    default:
      throw new Error('Unknown illustration: ' + id)
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>' +
    defs +
    '</defs>' +
    a.join('') +
    '</svg>'
  )
}
