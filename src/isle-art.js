// Coastal landmarks, rendered at double density by the island painting script.
// The local canvas is 400 × 400. The ground line lies at y = 376.
export async function islandArt(w) {
  let c,
    seed = 1193 + w * 71
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pi = Math.PI,
    tau = 2 * pi
  const snow = w === 2,
    night = w === 3,
    ember = w === 1
  const ink = ['#573338', '#4b2834', '#153572', '#311957'][w]
  const trim = ['#fffde6', '#ffdd86', '#d3feff', '#fff4a3'][w]
  const accent = ['#ef4331', '#ffad29', '#2090df', '#8d4bd7'][w]
  const wood = ['#f7cb73', '#b7612d', '#753824', '#49262e']
  const gold = ['#75362a', '#ffb433', '#fff8a7', '#f09c1a', '#893a23']
  const roofColors = [
    ['#ffc368', '#ff7030', '#c43323', '#631f2c'],
    ['#ffcb5e', '#e5761f', '#9e3820', '#52252e'],
    ['#fbffff', '#beeeff', '#789ad6', '#2c4986'],
    ['#ffb4fa', '#cc60d2', '#7241bd', '#3b236b'],
  ][w]
  const stone = [
    ['#fff3bc', '#e6b06e', '#aa6845', '#6e4442'],
    ['#ffaf53', '#c45927', '#733644', '#3a253b'],
    ['#efffff', '#85e0ff', '#3579cc', '#254386'],
    ['#c7b7ff', '#8777c7', '#574493', '#32215f'],
  ][w]
  const greens = [
    ['#eeff69', '#91d634', '#427b24', '#1a5240'],
    ['#ffec6c', '#ff8818', '#bf491c', '#6a2930'],
    ['#faffff', '#9ee9ff', '#358ab2', '#254582'],
    ['#ffe9ff', '#ee92f0', '#ab41c8', '#4d2671'],
  ][w]
  function render(n, fn) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = n
    c = canvas.getContext('2d', { willReadFrequently: true })
    c.lineCap = c.lineJoin = 'round'
    c.scale(n / 400, n / 400)
    fn()
    // Very fine paper texture over the broad fills, leaving highlights clear.
    const im = c.getImageData(0, 0, n, n)
    for (let i = 0; i < im.data.length; i += 4) {
      if (!im.data[i + 3]) continue
      const d = (rnd() + rnd() - 1) * 12
      for (let j = 0; j < 3; j++) im.data[i + j] += d
    }
    c.putImageData(im, 0, 0)
    return canvas
  }
  function at(x, y, s, fn, r = 0, sy = s) {
    c.save()
    c.translate(x, y)
    c.rotate(r)
    c.scale(s, sy)
    fn()
    c.restore()
  }
  function clipped(d, fn) {
    c.save()
    c.clip(new Path2D(d))
    fn()
    c.restore()
  }
  function G(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  const v = (y, z, ...k) => G(0, y, 0, z, ...k)
  const h = (x, z, ...k) => G(x, 0, z, 0, ...k)
  function draw(p, f, s, n = 2) {
    if (f) {
      c.fillStyle = f
      c.fill(p)
    }
    if (s) {
      c.strokeStyle = s
      c.lineWidth = n
      c.stroke(p)
    }
  }
  const P = (d, ...k) => draw(new Path2D(d), ...k)
  const L = (d, s, n = 2) => P(d, null, s, n)
  function E(x, y, a, b, f, s, n, r = 0) {
    const p = new Path2D()
    p.ellipse(x, y, a, b, r, 0, tau)
    draw(p, f, s, n)
  }
  function aura(x, y, a, b, color) {
    at(
      x,
      y,
      a,
      () => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        g.addColorStop(0, color)
        g.addColorStop(0.5, color.slice(0, 7) + '70')
        g.addColorStop(1, color.slice(0, 7) + '00')
        E(0, 0, 1, 1, g)
      },
      0,
      b
    )
  }
  const shade = (x = 200, y = 349, s = 188, b = 38) => aura(x, y, s, b, '#1e123fc0')
  const flash = (x, y, n = 1, k = '#fff') =>
    at(x, y, n, () => P('M-8 0 Q-1 -1 0 -14 Q1 -1 8 0 Q1 2 0 14 Q-1 2 -8 0', k))
  function bead(x, y, r, k = '#ffc939') {
    E(x, y, r, r, k, ink, Math.min(1.6, r * 0.17))
    E(x - r * 0.3, y - r * 0.45, r * 0.4, r * 0.3, '#fffdd2')
  }
  function arch(x, y, z, door = false) {
    at(x, y, z, () => {
      P('M-12 0V-28A12 12 0 0 1 12 -28V0Z', v(-40, 0, '#fffed3', '#ffc46b', '#d67124'), ink, 2)
      P(
        'M-8 0V-27A8 8 0 0 1 8 -27V0Z',
        door ? v(-36, 0, '#241937', '#692735', '#d16e2b') : v(-34, 0, '#233072', '#0877c9', '#9efbff'),
        ink,
        1.5
      )
      L('M0 -34V-1M-8 -20H8', trim, 1.5)
      L('M-13 0H13', trim, 3)
      if (door) bead(5, -10, 1.5)
      else L('M-5 -24L-1 -29M-5 -13L6 -24', '#fff9', 2)
    })
  }
  function bush(x, y, s, flowers = true) {
    at(x, y, s, () => {
      E(0, 3, 30, 11, '#170a334a')
      for (let i = 0; i < 19; i++) {
        const j = i / 18
        const x = (rnd() - 0.5) * (24 + 34 * j)
        const y = -23 + 25 * j + rnd() * 6
        const a = 5 + rnd() * 7
        E(x, y, a, a * 0.85, v(y - a, y + a, ...greens))
        E(x - 1, y - a * 0.6, a * 0.47, a * 0.16, greens[0], null, 0, -0.25)
        if (flowers && i % 2 === 0) {
          E(x, y - 1, 3, 3, i % 4 ? '#fff4b3' : night ? '#6af5ff' : '#ff4560')
          E(x - 1, y - 2, 1.4, 1.3, '#fff')
        }
      }
    })
  }
  function podium() {
    shade(200, 352, 196, 44)
    const d = 'M19 325Q29 299 86 294L150 277L286 284L369 311L382 342L326 362L256 370L138 372L56 361L21 349Z'
    P(d, h(20, 371, ...stone), ink, 2)
    clipped(d, () => {
      for (let x = 18; x < 385;) {
        const n = 7 + rnd() * 17
        P('M' + x + ' 296l' + n + ' -5 -4 65 -17 38 -2 -12Z', v(334, 378, stone[rnd() > 0.5 ? 1 : 2], stone[3]))
        x += n
      }
    })
    E(200, 324, 179, 42, v(282, 365, greens[0], greens[2], greens[1]), stone[1], 3)
    E(200, 318, 146, 34, v(284, 350, stone[0], stone[1]), stone[2])
    for (let i = 0; i < 18; i++) bush(60 + rnd() * 280, 300 + rnd() * 22, 0.5 + rnd() * 0.43)
  }
  function foreground() {
    for (let i = 0; i < 13; i++) {
      const a = (pi * i) / 12
      if (i === 6) continue
      bush(200 + Math.cos(a) * 152, 333 + Math.sin(a) * 28, 0.54 + rnd() * 0.52)
    }
  }
  function steps(x, y, width, count = 6) {
    for (let i = 0; i < count; i++) {
      const r = width * 0.5 + i * 2.4
      P(
        'M' + (x - r) + ' ' + (y + i * 5) + 'h' + r * 2 + 'l3 7h-' + (2 * r + 6) + 'Z',
        v(y + i * 5, y + i * 5 + 7, trim, stone[0], stone[2], stone[3]),
        ink,
        0.6
      )
    }
  }

  function cabin(tileset = roofColors) {
    shade(204, 333, 191, 56)
    const beams = night ? '#e9a83f' : ember ? '#67302a' : '#974324'
    const roof = 'M28 184L145 77L259 67L375 187L249 217L135 112L37 215Z'
    const wall = 'M44 184L137 83L239 188L236 341L44 312Z'
    const side = 'M236 189L354 157L350 306L236 341Z'
    P(
      wall,
      v(94, 338, ember ? '#b65d29' : '#dc974a', night ? '#fbccf3' : '#fff6c6', ember ? '#ec9947' : '#fcd885'),
      ink,
      5
    )
    P(side, v(168, 342, ink, night ? '#9561b4' : snow ? '#729ac0' : '#cd8146'), ink, 5)
    if (ember) for (let j = 0; j < 7; j++) L('M49 ' + (207 + j * 16) + 'l184 26 112 -31', '#90391c', 4)
    L('M47 190L47 311L236 339L350 305M236 205V337M350 174V303M46 186L236 211', beams, 12)
    L('M47 306L233 334L345 300', trim, 4)
    P('M272 132V47l39 -5v115Z', h(270, 311, '#fcce89', '#c9502e', '#722639'), ink, 4)
    P('M265 45l53 -5v19l-53 5Z', snow ? '#fff' : trim, ink, 4)
    P(roof, v(72, 201, ...tileset), ink, 6)
    const tiles = 'M140 73L259 65L379 187L251 215Z'
    P(tiles, v(65, 215, ...tileset), ink, 4)
    clipped(tiles, () => {
      for (let i = 0; i < 9; i++) {
        const y = 65 + i * 17
        L('M100 ' + (y + 24) + 'L400 ' + (y - 30), tileset[3], 3)
        L('M100 ' + (y + 27) + 'L400 ' + (y - 27), tileset[0], 1.25)
        for (let j = 0; j < 10; j++)
          L('M' + (140 + j * 24 + (i % 2) * 12) + ' ' + (y + 16 - 4 * j) + 'l14 13', '#fff7a654', 3)
      }
    })
    P('M19 206L136 67L261 210L243 226L136 105L32 226Z', h(20, 255, ...tileset), ink, 5)
    L('M22 203L137 72L254 205M136 72L259 61', tileset[0], 8)
    if (snow) L('M20 198L136 67L258 55L374 181M262 203L373 180', '#f5feff', 16)
    arch(135, 324, 2.62, true)
    for (const [x, y] of [
      [78, 267],
      [198, 278],
      [272, 272],
      [323, 259],
    ])
      arch(x, y, 1.33)
    bead(136, 166, 20, night ? '#ac74ff' : '#138dd7')
    flash(136, 166, 1.05)
    for (let i = 0; i < 4; i++) bush([47, 76, 218, 328][i], [328, 333, 345, 319][i], 1.2)
    steps(135, 325, 74)
    if (ember) {
      L('M270 291L350 221M273 225L347 292', '#f6c964', 9)
      L('M269 255Q282 231 304 223M272 268Q305 286 302 305', stone[0], 11)
    }
    if (night)
      for (const [x, y] of [
        [53, 197],
        [78, 99],
        [234, 146],
        [338, 186],
      ])
        flash(x, y, 1.2, '#fff3a7')
  }
  // Horizontal curved bands turn tower edges away from the sun.
  function band(x, y, r, s = 1, k = gold) {
    at(x, y, s, () => {
      r /= s
      P('M-' + r + ' 0q' + r + ' 11 ' + r * 2 + ' 0v8q-' + r + ' 12 -' + r * 2 + ' 0Z', h(-r, r, ...k), ink, 1.5)
      L('M-' + r + ' 0q' + r + ' 11 ' + r * 2 + ' 0', trim, 1.3)
    })
  }
  function palm(x, y, s, flip = 1) {
    at(
      x,
      y,
      flip * s,
      () => {
        P('M-6 4Q-16 -43 1 -76Q-6 -32 8 4Z', h(-12, 7, ...wood), ink, 1.5)
        for (let i = 0; i < 7; i++) L('M-8 ' + (-6 - i * 8) + 'l8 -2', '#653325', 1.6)
        for (let i = 0; i < 8; i++)
          at(
            1,
            -76,
            0.78 + rnd() * 0.48,
            () => {
              P('M-2 0Q24 -20 52 11L36 7L31 2L32 6L23 5L17 0L18 5Z', v(-9, 8, ...greens), greens[3], 1.4)
              L('M1 0Q27 -8 46 7', greens[0], 1.2)
            },
            (i * tau) / 8 - 0.2
          )
        for (let i = 0; i < 3; i++) bead(6 - i * 6, -76 + rnd() * 10, 4, '#633224')
      },
      0,
      s
    )
  }
  function lighthouse() {
    podium()
    palm(329, 307, 0.95, -1)
    palm(78, 311, 0.86)
    const body = 'M167 313L190 112H245L268 313Q229 344 167 313Z'
    P(body, h(167, 265, '#af8179', '#ffefce', '#fffdf3', '#d8ddd9', '#7a7e95'), ink, 3)
    clipped(body, () => {
      for (const y of [95, 181, 265]) {
        P(
          'M158 ' + y + 'q60 24 120 0v42q-60 28 -120 0Z',
          h(167, 266, '#9c2926', '#ff6732', '#fd3e26', '#ca282b', '#742133')
        )
      }
      for (let i = 0; i < 230; i++) {
        const x = 170 + rnd() * 98,
          y = 115 + rnd() * 200
        L('M' + x + ' ' + y + 'l' + (2 + rnd() * 5) + ' ' + (211 - x) / 90, '#63323720', 2)
      }
    })
    for (const [x, y] of [
      [201, 161],
      [230, 216],
      [203, 254],
    ])
      arch(x, y, 0.64)
    band(218, 308, 52, 1.45, stone)
    band(218, 298, 50, 0.9, stone)
    arch(221, 324, 1.18, true)
    steps(221, 325, 38, 8)
    for (let i = -2; i <= 2; i++) P('M' + (217 + i * 17) + ' 109l' + (3 - i * 7) + ' 28 -10 -7 -7 -19Z', ink)
    E(217, 103, 54, 13, wood[1], ink, 2)
    band(217, 103, 54)
    P('M186 49H249V99Q216 112 186 99Z', h(186, 249, '#4d394b', '#ff8618', '#fff7a5', '#ffb52e', '#65254a'), ink, 3)
    E(217, 79, 17, 22, '#fff692')
    E(217, 79, 11, 16, '#ffffec')
    aura(217, 75, 74, 57, '#ffdc3596')
    for (let x = -3; x <= 3; x++) {
      L('M' + (217 + x * 10) + ' 54v47', ink, 1.9)
      L('M' + (217 + x * 10 + 1) + ' 54v47', trim, 0.8)
    }
    for (let x = -4; x <= 4; x++) L('M' + (217 + x * 13) + ' ' + (92 - x * x * 0.56) + 'v15', ink, 2.6)
    L('M165 84Q216 102 269 84', ink, 3)
    L('M165 83Q216 101 269 83', trim, 1.2)
    P(
      'M174 55Q183 34 205 27L217 18L229 27Q252 34 260 55Q224 67 174 55Z',
      h(174, 260, '#c33c19', '#ff7c20', '#ef3020', '#8d1d30', '#532344'),
      ink,
      2.5
    )
    for (const x of [-30, -12, 11, 29])
      L('M217 25Q' + (217 + x * 0.85) + ' 28 ' + (217 + x) + ' 57', '#ffac557f', 1.5)
    band(217, 54, 44, 0.57)
    bead(217, 19, 5)
    flash(206, 72, 0.83)
    at(37, 201, 0.41, cabin)
    at(261, 234, 0.273, cabin)
    palm(303, 327, 0.7)
    foreground()
  }
  function volcano() {
    shade()
    // Columnar basalt and radiant cracks flowing down from the caldera.
    const d =
      'M15 336L25 291L48 278L58 249L90 240L113 211L126 171L151 153L167 107L199 95L252 101L268 148L297 180L309 221L329 246L359 258L386 315L378 338L312 358L202 370L104 363Z'
    P(d, h(13, 382, '#83505a', '#e77d39', '#9b4840', '#432840', '#231d36'), ink, 3)
    clipped(d, () => {
      for (let i = 0; i < 44; i++) {
        const k = i / 43
        const x = -30 + k * 460,
          y = 100 + rnd() * 54
        const pt = 'M' + (164 + k * 89) + ' ' + (y - 56) + 'L' + x + ' 393l' + (13 + rnd() * 27) + ' -76Z'
        P(pt, v(103, 358, '#ffbe3d', i % 3 ? '#804038' : '#46283e', '#311f33'))
      }
      for (let i = 0; i < 180; i++) {
        const x = rnd() * 400,
          y = 140 + rnd() * 240,
          s = 0.2 + rnd() * 0.97
        at(x, y, s, () => {
          P('M-18 2L-12 -9L8 -13L17 -6L13 24L-19 18Z', v(-12, 23, '#aa624a', '#562e39', '#342137'), ink, 1.8)
          P('M-18 2L-12 -9L8 -13L17 -6L-1 -1Z', x < 203 ? '#df8050' : '#95514a')
          P('M-1 -1L17 -6L13 25L-5 19Z', '#411f365f')
          L('M-12 -9L8 -13', '#ffb74f', 1.5)
        })
      }
    })
    const cracks = [
      'M172 111L155 159L131 176L121 215L77 256L47 268L28 310',
      'M204 110C182 145 218 175 175 199S156 227 132 253S92 280 124 323S111 345 121 362',
      'M241 106L251 152L289 202L300 250L329 278L357 340',
      'M174 196L198 238L180 260L216 285L203 317L246 364',
      'M224 105L240 167L230 194L248 248L305 314L291 355',
    ]
    // Tapering rivulets follow the channels and widen in rocky pools.
    const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    clipped(d, () => {
      cracks.forEach((path, i) => {
        guide.setAttribute('d', path)
        const length = guide.getTotalLength()
        const r = i === 1 ? 8.3 : i === 3 ? 2.6 : 4.5
        const edges = []
        for (let u = 0; u < length; u += 2.8) {
          const a = guide.getPointAtLength(u),
            b = guide.getPointAtLength(u + 1)
          const spread =
            r * (1 + 0.16 * Math.cos(u * 0.18) + 0.34 * Math.sin(u * 0.107) + 0.43 * rnd() - (u / length) * 0.42)
          edges.push({ x: a.x, y: a.y, sx: (a.y - b.y) * spread, sy: (b.x - a.x) * spread })
        }
        for (const [k, t] of [
          ['#ff3d0e69', 2.0],
          ['#ff3600', 1.13],
          ['#ff8e12', 0.77],
          ['#ffec40', 0.4],
        ]) {
          const p = new Path2D()
          for (const dir of [1, -1]) {
            for (let j = 0; j < edges.length; j++) {
              const a = edges[dir === 1 ? j : edges.length - j - 1]
              const f = dir * t * (0.61 + rnd() * 0.65)
              p.lineTo(a.x + a.sx * f, a.y + a.sy * f)
            }
          }
          p.closePath()
          draw(p, k)
        }
        for (const a of edges) {
          const d = (rnd() - 0.5) * 2
          E(
            a.x + d * a.sx,
            a.y + d * a.sy,
            0.4 + rnd() * 1.1,
            0.5 + rnd() * 2.4,
            rnd() > 0.32 ? '#fff8a0' : '#aa1f23'
          )
        }
      })
    })
    for (let i = 0; i < 16; i++) {
      const y = 12 + rnd() * 74,
        x = 201 + (83 - y) * 1.1 + (rnd() - 0.5) * 54,
        r = Math.min(13 + rnd() * 29, y - 4)
      E(x, y, r, r * 0.78, v(y - r, y + r, '#ffd0a0', '#c65b4e', '#562a40'))
    }
    E(209, 105, 54, 18, '#52172a', '#ff7516', 5)
    E(209, 105, 49, 15, '#ffed5a', '#f93910', 4)
    aura(209, 103, 116, 95, '#ff7216')
    for (let i = 0; i < 22; i++) {
      const x = 171 + rnd() * 76,
        y = 36 + rnd() * 65
      const d = 'M' + x + ' 105q-5 -8 ' + (x - 200) / 3 + ' ' + (y - 104)
      L(d, '#fc4d13', 7)
      L(d, '#ffdf21', 3)
      E(x + (x - 200) / 3, y - 5, 2, 4, '#fffca6')
    }
    P('M180 107Q201 74 194 53Q216 72 209 91Q229 73 224 59Q241 85 233 107Q213 122 180 107', '#fff792')
    for (let i = 0; i < 90; i++) E(129 + rnd() * 170, 12 + rnd() * 180, rnd() * 2, rnd() * 3, '#ffdb48')
    for (let j = 0; j < 25; j++) {
      const x = 42 + rnd() * 303,
        y = 324 + 23 * Math.sin(x / 113) + rnd() * 18
      const t = rnd() * 0.57 + 0.45
      at(x, y, t, () => {
        P('M-15 0L-9 -18L4 -23L21 -9L16 1L-2 4Z', h(-12, 17, ...stone), ink, 1.9)
        P('M-14 0L-9 -18L4 -23L-1 -11Z', '#ffbb53')
        P('M4 -23L21 -9L16 1L-1 -11Z', '#853130')
      })
    }
  }
  function palace() {
    podium()
    const ice = ['#243688', '#189ed7', '#b9fdff', '#5298ff', '#283e89']
    function spire(x, y, r, b) {
      const a = b + r * 2.75
      at(x, y, 1, () => {
        P(
          'M-' + r + ' ' + a + 'V0Q0 9 ' + r + ' 0V' + a + 'Z',
          h(-r, r, '#366ac4', '#a7fcff', '#eefcff', '#7dbbea', '#3f63bf'),
          ink,
          2.2
        )
        L('M' + -r * 0.58 + ' ' + a + 'V0M' + r * 0.57 + ' ' + a + 'V0', '#fff', 2)
        P(
          'M0 ' + b + 'L-' + r * 1.3 + ' ' + a + 'L0 ' + (a + 9) + 'L' + r * 1.3 + ' ' + a + 'Z',
          h(-r, r, ...ice),
          ink,
          1.9
        )
        P('M0 ' + b + 'L-' + r * 0.61 + ' ' + (a + 4) + 'L0 ' + (a + 9) + 'Z', '#bdffff')
        L('M0 ' + b + 'V' + (a + 9) + 'M-' + r + ' ' + a + 'L0 ' + (a + 9) + 'L' + r + ' ' + a, '#fff', 2)
        band(0, a - 2, r * 1.26, r * 0.027, ice)
        band(0, -11, r * 1.15, r * 0.03, ice)
        arch(0, a + r * 2.3, r * 0.042)
        if (r > 15) {
          band(0, a + r * 2.55, r * 1.09, r * 0.027, ice)
          arch(0, a + r * 4.49, r * 0.033)
          band(0, a + r * 4.66, r * 1.09, r * 0.023, ice)
        }
        bead(0, b, r * 0.13, '#ecffff')
        flash(0, b, r * 0.036)
      })
    }
    for (const [x, r, z] of [
      [74, 15, 159],
      [117, 23, 93],
      [160, 15, 118],
      [200, 34, 30],
      [253, 19, 86],
      [299, 18, 133],
      [334, 12, 159],
    ])
      spire(x, 303, r, z - 303)
    P('M69 311V244L200 178L329 244V311L200 342Z', h(73, 330, ...ice), ink, 2)
    L('M69 244L200 178L329 244', '#fff', 10)
    P('M124 222L200 120L276 222V332L200 350L124 332Z', h(123, 272, ...ice), ink, 3)
    L('M122 224L200 118L278 224', '#fff', 8)
    L('M122 235L200 132L278 235', '#77efff', 3)
    for (const x of [79, 127, 273, 321]) spire(x, 321, 17, x === 79 || x === 321 ? -149 : -216)
    for (const x of [57, 104, 151, 249, 296, 343]) spire(x, 338, 9, -116)
    P('M166 340V260Q168 229 200 213Q232 229 234 260V340Z', v(224, 341, '#139ac7', '#5750b6', '#142455'), trim, 8)
    L('M200 219V338M168 276H232M169 277L200 236L231 277L200 317Z', '#79f7ff', 3)
    bead(200, 277, 11, '#75f2ff')
    flash(200, 277, 1.4)
    P('M175 195L200 156L225 195L200 214Z', h(175, 225, ...ice), '#fff', 2.8)
    aura(200, 199, 36, 38, '#9dffff')
    flash(200, 197, 1.91)
    foreground()
    steps(200, 331, 71, 9)
    for (let i = 0; i < 30; i++) flash(65 + rnd() * 270, 48 + rnd() * 246, 0.43 + rnd() * 0.5)
  }
  function observatory() {
    podium()
    const bronze = h(67, 339, ...gold)
    const indigo = h(94, 315, '#372653', '#7967be', '#5f54b7', '#2c246a', '#201541')
    P('M75 174V316Q200 358 325 316V174Z', h(75, 325, '#ea985d', '#ffe9a6', '#fbcca0', '#a05372', '#56234f'), ink, 4)
    E(200, 174, 132, 34, indigo, ink, 3)
    for (let j = 0; j <= 8; j++) {
      const a = (pi * j) / 8
      const x = 200 + 120 * Math.cos(a),
        y = 173 + 34 * Math.sin(a)
      arch(x, y + 68, 1.24)
      spotlight(x, y + 59)
      if (j < 8) {
        const b = a + pi / 16,
          X = 200 + 120 * Math.cos(b),
          Y = 173 + 34 * Math.sin(b)
        L('M' + X + ' ' + Y + 'v125', ink, 12)
        L('M' + X + ' ' + Y + 'v125', gold[1], 8)
        L('M' + (X - 2) + ' ' + Y + 'v125', trim, 2)
      }
    }
    function spotlight(x, y) {
      aura(x, y, 21, 22, '#ffea56d9')
      flash(x, y, 0.41)
    }
    for (const y of [192, 244, 251, 311]) {
      const d = 'M72 ' + y + 'Q200 ' + (y + 49) + ' 328 ' + y
      L(d, ink, 17)
      L(d, bronze, 12)
      L(d, trim, 2)
    }
    const dome = 'M78 174C79 105 112 57 200 47C282 56 322 118 322 174Q200 223 78 174Z'
    P(dome, indigo, ink, 4)
    clipped(dome, () => {
      for (let i = 0; i < 264; i++) E(86 + rnd() * 228, 47 + rnd() * 168, rnd() + 0.17, rnd() + 0.32, '#fffada')
      for (let i = -3; i <= 3; i++) {
        const d = 'M200 47Q' + (200 + i * 44) + ' 74 ' + (200 + 43 * i) + ' 218'
        L(d, ink, 9)
        L(d, bronze, 6)
        L(d, '#fffcb0', 1.8)
      }
      for (const y of [45, 111, 172]) {
        const d = 'M63 ' + y + 'Q200 ' + (y + 61) + ' 337 ' + y
        L(d, ink, 11)
        L(d, bronze, 8)
        L(d, trim, 2)
      }
      for (let j = 0; j < 5; j++) flash(108 + j * 42, 145 + Math.sin(j * 0.8) * 17, 0.79, '#ffe470')
    })
    bead(200, 45, 13)
    flash(200, 38, 1.4)
    at(
      213,
      143,
      1,
      () => {
        const brass = v(-34, 34, ...gold)
        P('M-15 -20L141 -34V34L-15 20Z', v(-34, 34, '#302252', '#7a67a9', '#6449a7', '#331955', '#220c3b'), ink, 3)
        for (const [x, r, b] of [
          [0, 23, 17],
          [40, 28, 9],
          [87, 33, 12],
          [132, 42, 20],
        ]) {
          P('M' + x + ' -' + r + 'h' + b + 'v' + r * 2 + 'h-' + b + 'Z', brass, ink, 2)
          L('M' + (x + 3) + ' -' + r + 'v' + r * 2, trim, 1.5)
        }
        E(152, 0, 20, 42, brass, ink, 2)
        E(153, 0, 15, 35, v(-32, 31, '#1e173f', '#0b144f', '#4151c8', '#48fff3'), ink, 2)
        E(148, -13, 5, 12, '#c9fdff')
        flash(147, -18, 0.98)
      },
      -0.65
    )
    for (const x of [72, 328]) {
      at(x, 316, 0.9, () => {
        P('M-29 -98H29V0Q0 14 -29 0Z', h(-29, 29, ...gold), ink, 3)
        P('M-37 -93Q-11 -119 0 -161Q11 -119 37 -93Q0 -76 -37 -93Z', h(-34, 35, ...roofColors), ink, 3)
        band(0, -96, 37)
        bead(0, -158, 6)
        arch(0, -15, 1.52)
        spotlight(0, -29)
      })
    }
    arch(200, 344, 2.12, true)
    L('M192 296L200 278L208 296L200 315Z', trim, 3)
    steps(200, 338, 63, 7)
    foreground()
    for (const x of [49, 121, 270, 357]) flash(x, 293 + rnd() * 51, 0.73)
  }
  function post(x, y, z, flag = false) {
    at(x, y, z, () => {
      E(0, 0, 11, 4, '#28193654')
      P('M-6 0V-44H6V0Q1 5 -6 0Z', h(-6, 6, ...wood), ink, 1.6)
      E(0, -43, 7, 3, snow ? '#fff' : '#ffeb9e', ink, 1.8)
      for (let i = 0; i < 3; i++) L('M-7 ' + (-35 + i * 3) + 'q5 4 14 0', trim, 1.7)
      if (flag) {
        L('M0 -45V-116', ink, 5)
        L('M-1 -45V-116', trim, 2)
        P('M0 -112Q22 -124 51 -103L37 -97L47 -82Q20 -99 0 -83Z', v(-118, -83, accent, roofColors[2]), ink, 2)
        flash(18, -101, 0.75, trim)
        bead(0, -117, 5)
      }
    })
  }
  function pier() {
    const pt = (t, k) => [42 + t * 228 + 76 * k, 331 - t * 116 + 40 * k]
    for (const k of [0, 1]) {
      const [x, y] = pt(0, k)
      L('M' + x + ' ' + y + 'l228 -116', ink, 15)
    }
    for (let j = 0; j < 20; j++) {
      const [x, y] = pt(j / 20, 0)
      P(
        'M' + x + ' ' + y + 'l73 39 12 -6 -73 -39Z',
        v(y - 6, y + 39, '#fff3a4', j % 2 ? '#ffbf65' : '#d7894b', '#ae5b28'),
        ink,
        1.4
      )
      L('M' + (x + 4) + ' ' + (y - 1) + 'l65 36', '#ffe492', 1.2)
    }
    for (const k of [0, 1]) {
      for (let i = 0; i <= 4; i++) {
        const [x, y] = pt(i / 4, k)
        if (i < 4) {
          const d = 'M' + x + ' ' + (y - 30) + 'q28 9 57 -29'
          L(d, ink, 5)
          L(d, '#fff3b7', 2.8)
        }
        post(x, y, 1, i === 3 && k === 0)
        if (i < 4) L('M' + x + ' ' + (y - 50) + 'l7 -2', trim, 1)
      }
    }
    if (night)
      for (let i = 0; i < 5; i++) {
        const [x, y] = pt(i / 4, 1)
        spot(x, y - 47)
      }
  }
  function spot(x, y) {
    aura(x, y, 23, 23, '#ffec53be')
    flash(x, y, 0.86)
  }
  function boat() {
    for (let i = 0; i < 35; i++) {
      const x = 35 + rnd() * 309,
        y = 327 + rnd() * 45
      L('M' + x + ' ' + y + 'l' + (5 + rnd() * 28) + ' -4', '#dbffffaf', 3 + rnd() * 7)
    }
    E(204, 317, 166, 41, '#1c205d66')
    P('M29 283Q188 253 367 250Q291 362 88 334Z', h(32, 369, ...wood), ink, 7)
    P('M29 283Q91 346 367 250Q332 361 85 355Z', v(266, 356, ...wood), ink, 6)
    L('M41 287Q142 340 358 258', trim, 8)
    L('M73 329Q182 364 330 298', wood[0], 4)
    L('M174 285V45', ink, 14)
    L('M170 284V42', '#ffbd57', 6)
    P('M171 75Q99 116 63 241Q102 217 172 254Z', v(88, 248, '#fff6cd', accent, roofColors[2]), ink, 5)
    P(
      'M174 74Q279 105 350 235Q266 218 160 270Q221 166 174 74Z',
      h(165, 349, '#ffd49e', '#fff9df', '#fffcd5', '#e7ad69'),
      ink,
      5
    )
    P('M174 74Q279 105 350 235L326 230Q265 124 174 74Z', accent)
    P('M174 61Q142 21 68 44L85 58L56 77Q125 64 174 87Z', accent, ink, 4)
    bead(174, 43, 10)
    E(241, 176, 31, 32, accent, ink, 3)
    flash(241, 176, 1.83, trim)
    for (let i = 0; i < 4; i++) bead(113 + i * 49, 330 - i * i * 2.5, 8, '#69ddf4')
  }
  function fall() {
    const tones = ember
      ? ['#fff477', '#ffac19', '#ff4b0d', '#be1515']
      : night
        ? ['#efffff', '#49f0fc', '#6240c6', '#502b88']
        : ['#ffffff', '#85efff', '#2dbffb', '#2256c6']
    const d = 'M72 97Q84 48 162 47H265Q326 59 326 142L346 333Q245 361 47 324Q89 230 72 97Z'
    E(200, 336, 190, 41, tones[2] + '9e')
    P(d, h(56, 342, ...tones, ...tones), tones[2], 3)
    clipped(d, () => {
      for (let i = 0; i < 95; i++) {
        const x = 44 + rnd() * 305,
          y = 54 + rnd() * 198
        L(
          'M' + x + ' ' + y + 'q4 48 ' + (x - 182) * 0.1 + ' ' + (22 + rnd() * 114),
          tones[i % 4] + 'be',
          2 + rnd() * 9
        )
      }
      L('M56 92Q138 46 321 92', tones[0], 16)
      if (snow)
        for (let i = 0; i < 25; i++) {
          const x = 68 + rnd() * 244
          P('M' + x + ' 93l19 0 -10 ' + (30 + rnd() * 179) + 'Z', tones[0], tones[1], 3)
        }
    })
    for (let i = 0; i < 48; i++) {
      const x = 38 + rnd() * 325,
        y = 298 + rnd() * 45,
        a = 8 + rnd() * 23
      E(x, y, a, a * 0.7, v(y - a, y + a, ...tones))
      E(x + rnd() * 18, y - rnd() * 70, 4, 7, tones[0])
    }
    aura(201, 286, 173, 77, tones[0] + 'ab')
    for (let i = 0; i < 12; i++) flash(65 + rnd() * 270, 123 + rnd() * 192, 0.53 + rnd() * 0.62)
  }
  return {
    monument: render(848, [lighthouse, volcano, palace, observatory][w]),
    pier: render(512, pier),
    boat: render(288, boat),
    house: render(256, cabin),
    cottage: render(256, () =>
      cabin(
        [
          ['#cbf7dc', '#3fb7ad', '#286997', '#263353'],
          ['#ffe097', '#c85934', '#912537', '#391f37'],
          ['#fffdeb', '#afe5f8', '#5989cb', '#33417d'],
          ['#fdd7ff', '#68aaf9', '#464ba3', '#28194a'],
        ][w]
      )
    ),
    lodge: render(256, () => cabin([trim, stone[1], stone[2], stone[3]])),
    fall: render(352, fall),
  }
}
