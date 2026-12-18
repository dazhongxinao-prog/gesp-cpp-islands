// Painted once at startup. Local coordinates are 200 × 200, with the foot at (100, 188).
const seasons = [
  {
    leaves: ['#14584c', '#11765a', '#2ea94e', '#7bd83b', '#e5fa66'],
    fruit: '#ff8451',
    stone: ['#384c64', '#52697b', '#849890', '#c4c6aa', '#ffedbe'],
    gem: ['#087781', '#11bbc4', '#98fff1'],
    flower: ['#fffbea', '#ff6571', '#ffbd24'],
  },
  {
    leaves: ['#783b4a', '#b43d32', '#eb5b22', '#ff9c17', '#fff275'],
    fruit: '#ffde59',
    stone: ['#503349', '#79453f', '#b66c4b', '#e39a56', '#ffe79a'],
    gem: ['#d53620', '#ff8e26', '#ffea70'],
    flower: ['#fff8bc', '#ed3b48', '#ffcf2d'],
  },
  {
    leaves: ['#163f70', '#0b5d81', '#138f9e', '#48cdc4', '#bbffe8'],
    fruit: '#f24a54',
    stone: ['#264679', '#3b71ae', '#6099c7', '#a8dceb', '#ebffff'],
    gem: ['#2655c1', '#23cfff', '#bbfffe'],
    flower: ['#f5fcff', '#38cffa', '#bf85fb'],
  },
  {
    leaves: ['#39256e', '#6b34a5', '#ac52d0', '#f18de1', '#ffe5ff'],
    fruit: '#ffdd71',
    stone: ['#312364', '#47317d', '#6857b6', '#ad8fd5', '#eecfff'],
    gem: ['#7033cc', '#da62ff', '#ffc4ff'],
    flower: ['#f8abff', '#84faff', '#ffe482'],
  },
]

export async function makeScenery(w) {
  const { leaves, fruit, stone, gem, flower } = seasons[w]
  const snow = w === 2,
    night = w === 3
  const wood = night ? '#48214c' : '#652e31'
  const frost = ['#558fc5', '#92cde9', '#d3f6ff', '#ffffff']
  const turn = 2 * Math.PI
  let c, seed
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  function paint(width, fn) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = width
    c = canvas.getContext('2d')
    c.scale(width / 200, width / 200)
    c.lineCap = c.lineJoin = 'round'
    seed = 103 + w
    fn()
    return canvas
  }

  function at(x, y, s, fn, angle = 0, ys = s) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(s, ys)
    fn()
    c.restore()
  }
  function grad(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a))
    return g
  }
  const vert = (top, bottom, ...colors) => grad(0, top, 0, bottom, ...colors)
  function draw(shape, fill, stroke, line = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fill(shape)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = line
      c.stroke(shape)
    }
  }
  const p = (d, ...style) => draw(new Path2D(d), ...style)
  const line = (d, color, width) => p(d, null, color, width)
  function oval(x, y, rx, ry, fill, stroke, width, angle = 0) {
    const shape = new Path2D()
    shape.ellipse(x, y, rx, ry, angle, 0, turn)
    draw(shape, fill, stroke, width)
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    oval(x, y, r, r, g)
  }
  function shade(x = 100, y = 182, r = 78, h = 16) {
    at(
      x,
      y,
      r,
      () => {
        const g = c.createRadialGradient(-0.04, 0, 0, 0, 0, 1)
        g.addColorStop(0, '#101d48aa')
        g.addColorStop(0.65, '#0c255c60')
        g.addColorStop(0.93, '#0d1f4600')
        oval(0, 0, 1, 1, g)
      },
      0,
      h
    )
  }
  function shine(x, y, s, color = '#fff') {
    at(x, y, s, () => p('M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10', color))
  }
  function berry(x, y, s, color = fruit) {
    oval(x + 0.6 * s, y + 2 * s, s * 1.15, s, '#4021396d')
    oval(x, y, s, s, color)
    oval(x - 0.25 * s, y - 0.45 * s, 0.37 * s, 0.24 * s, '#ffffcf')
  }
  // Soft, overlapping masses, with little pairs of leaves catching the light.
  function tuft(x, y, s, colors = leaves, detail = true, ys = s) {
    const [ink, low, mid, hi, rim] = colors
    at(
      x,
      y,
      s,
      () => {
        p(
          'M-27 6C-32 0 -29 -12 -21 -12Q-19 -22 -9 -19C-3 -28 10 -26 13 -17Q23 -19 25 -9C34 -7 33 9 24 12Q21 21 10 18Q3 27 -7 19C-14 23 -25 18 -24 12Z',
          grad(-4, -20, 7, 21, hi, mid, low),
          ink,
          2
        )
        p(
          'M-27 5Q-25 10 -16 8Q-10 16 -5 11Q4 16 9 9Q20 11 20 4Q27 4 29 -3Q34 7 23 12Q20 20 10 17Q2 26 -7 18Q-18 23 -24 11Z',
          ink + '63'
        )
        p(
          'M-26 -3Q-24 -13 -18 -11Q-17 -20 -9 -17Q-1 -27 9 -19Q18 -16 16 -12Q10 -14 7 -8Q-1 -13 -5 -7Q-14 -11 -15 -4Q-21 -7 -26 -3',
          grad(-8, -22, -3, -4, rim, hi)
        )
        if (!detail) return
        for (let i = 0; i < 14; i++) {
          const a = rand() * turn,
            d = rand() ** 0.5
          const xx = Math.cos(a) * 22 * d,
            yy = Math.sin(a) * 16 * d - 2
          oval(xx, yy, 1.35, 2.6, yy < -4 ? rim : hi, null, 0, rand() - 0.95)
          if (i % 2) oval(xx + 3, yy - 0.2, 1, 2, yy < -4 ? rim : hi, null, 0, 0.69)
        }
      },
      0,
      ys
    )
  }
  function tree(x, y, s) {
    if (snow) return pine(x, y, s)
    at(x, y, s, () => {
      if (night) {
        for (const [xx, yy, dx] of [
          [-53, -82, 5],
          [48, -91, 15],
          [-35, -92, -14],
          [62, -96, 2],
        ]) {
          at(
            xx,
            yy,
            1,
            () => {
              line('M0 0Q-14 23 0 44', leaves[1], 2)
              for (let k = 1; k < 6; k++)
                oval(-7 + (k - 3) ** 2 * 1.35, 7 * k, 3.1, 6, leaves[3], leaves[1], 1, k % 2 ? 0.5 : -0.5)
              shine(0, 42, 0.7, '#ffe687')
            },
            dx * 0.025
          )
        }
      }
      p(
        'M-38 0Q-3 -10 -14 -57L-40 -87L-31 -88L-6 -67L7 -91L12 -61L37 -79Q12 -46 13 -24Q13 -7 36 -1Q20 4 7 -2L-2 4L-9 0Q-22 4 -38 0Z',
        grad(-16, 0, 16, 0, '#ffc169', '#bc6037', wood),
        wood,
        4
      )
      line('M-16 -6Q-4 -14 -8 -41M-9 -47L-18 -58', '#ffd985', 3)
      line('M3 -27Q0 -15 5 -7', wood, 2)
      if (w === 1) {
        // Pointed lobes give the autumn canopy its own silhouette.
        for (const [xx, yy, h] of [
          [0, -71, 1],
          [-6, -106, 0.77],
          [3, -139, 0.52],
        ]) {
          at(xx, yy, h, () => {
            p(
              'M-76 0Q-56 -16 -45 -47L-34 -38L-10 -72L3 -58L27 -81L25 -56L43 -54Q46 -28 74 -9L57 -4L70 9L29 6L22 16L-2 9L-16 20L-39 4L-63 8L-58 0Z',
              vert(-68, 12, leaves[4], leaves[3], leaves[2], leaves[1]),
              leaves[0],
              3.5
            )
            p(
              'M-73 -2Q-57 -19 -45 -44L-35 -29L-9 -62L8 -43L24 -60L26 -39L39 -47L50 -24L36 -28L30 -17L17 -28L-3 -18L-23 -28L-34 -15L-45 -24L-46 -14Z',
              vert(-47, -4, leaves[4], leaves[3])
            )
            line('M-52 -17L-45 -33L-39 -27M3 -28L15 -38', leaves[4], 3)
            for (let i = 0; i < 26; i++) {
              const xx = rand() * 88 - 44,
                yy = rand() * 29 - 27
              oval(xx, yy, 2, 4.2, i % 2 ? leaves[4] : leaves[3], null, 0, rand() * 2 - 1)
            }
          })
        }
        tuft(-20, -8, 0.45)
        tuft(22, -6, 0.37)
        return
      }
      tuft(-34, -81, 1.19, leaves, false)
      tuft(27, -82, 1.45, leaves, false)
      tuft(0, -114, 2.06, leaves, false, 2.35)
      tuft(-39, -104, 1.26)
      tuft(41, -105, 1.19)
      tuft(7, -97, 1.5)
      tuft(-10, -134, 1.49)
      for (const [a, b] of [
        [-51, -93],
        [-18, -128],
        [14, -145],
        [-9, -84],
        [52, -110],
        [27, -85],
      ])
        if (night) blossom(a, b, 0.56, '#ffd9fb')
        else berry(a, b, 5)
      if (night)
        for (const [a, b] of [
          [-51, -133],
          [32, -120],
          [0, -73],
          [66, -70],
        ])
          shine(a, b, 1.15, '#fffcd2')
      tuft(-24, -9, 0.5)
      tuft(19, -6, 0.42)
    })
  }
  function pine(x, y, s) {
    at(x, y, s, () => {
      p('M-17 0L-9 -58H10L17 0Q0 6 -17 0', '#88535f', wood, 3)
      for (let i = 0; i < 3; i++) {
        at(
          0,
          -19 - i * 41,
          1 - i * 0.205,
          () => {
            p(
              'M0 -101Q-23 -44 -66 -18L-44 -15L-53 -4Q-29 -3 -21 -8Q-19 2 3 6Q26 3 32 -9Q45 -5 58 -9L46 -18L65 -20Q21 -52 0 -101',
              grad(-40, -34, 40, 0, leaves[3], leaves[2], leaves[0]),
              leaves[0],
              3
            )
            p(
              'M-54 -29Q-25 -58 -7 -107Q0 -122 8 -104Q29 -52 55 -28Q64 -11 36 -21Q28 -4 12 -14Q-7 7 -21 -14Q-39 -8 -39 -21Q-61 -14 -54 -29',
              grad(-14, -44, 19, -8, ...frost.slice().reverse()),
              frost[0],
              2.2
            )
            p('M-49 -29Q-24 -55 -5 -105Q4 -123 12 -84Q-2 -83 -7 -60L-12 -64Q-17 -36 -34 -31L-32 -36Z', '#fff')
            p(
              'M-47 -31Q-34 -29 -23 -46Q-19 -33 -13 -48Q-4 -33 5 -55Q0 -31 19 -30Q10 -24 4 -29Q-7 -15 -16 -29Q-23 -24 -29 -31Z',
              '#a7dafa'
            )
            p(
              'M-36 -32Q-30 -33 -22 -43Q-13 -39 -7 -51Q0 -46 7 -58Q2 -42 17 -38Q12 -31 1 -37Q-9 -30 -14 -36L-26 -32L-29 -36Z',
              '#e0fbff'
            )
            line('M-3 -12L5 -17M28 -26L32 -27', '#fff', 3)
            if (!i) berry(21, -17, 5)
          },
          (i - 1) * 0.04,
          i === 2 ? 0.66 : 0.85
        )
      }
      oval(5, -1, 19, 5, frost[2], frost[0], 1)
    })
  }
  function palm(x, y, s) {
    at(x, y, s, () => {
      p(
        'M-19 0Q14 -46 -4 -117L7 -121Q31 -65 10 1Q-9 7 -19 0',
        grad(-9, 0, 21, 0, '#ffc769', '#c6743a', wood),
        wood,
        3
      )
      for (let i = 0; i < 6; i++) line(`M${-8 + Math.sin(i * 0.54) * 12} ${-10 - i * 15}q9 5 18 3`, wood, 2.5)
      at(0, -111, 1, () => {
        for (const a of [-2.83, -1.98, -1.14, 0.82, -0.21, -3.59, 0.28, 1.45]) {
          at(
            0,
            0,
            1,
            () => {
              p(
                'M0 0Q32 -43 70 4L52 0L45 -10L46 0L32 1L24 -8L25 4Q12 5 0 0',
                vert(-20, 6, leaves[4], leaves[3], leaves[1]),
                leaves[0],
                2.3
              )
              line('M3 -2Q32 -17 59 -3', leaves[4], 1.4)
            },
            a
          )
        }
        berry(-10, 5, 9, '#b3662e')
        berry(8, 9, 9, '#d28541')
      })
    })
  }
  function grove() {
    shade(100, 181, 100, 19)
    if (!w) {
      palm(122, 167, 0.86)
      tree(56, 177, 0.57)
      tuft(105, 169, 1.06)
      tuft(151, 178, 0.56)
    } else {
      tree(103, 163, 0.86)
      tree(47, 176, 0.57)
      tree(154, 178, 0.55)
      tuft(96, 173, 0.64)
    }
    rock(68, 187, 0.21)
    rock(135, 190, 0.16)
  }
  function blossom(x, y, s, color) {
    at(x, y, s, () => {
      for (let i = 0; i < 5; i++) at(0, 0, 1, () => oval(0, -8, 6, 8, color, '#76255442', 0.9), (i * turn) / 5)
      berry(0, 0, 6, '#ffae0f')
    })
  }
  function bouquet() {
    shade(100, 180, 96, 20)
    const lg =
      snow || night ? ['#18567b', '#2291a3', '#47cbbe', '#a6f6d8'] : ['#155733', '#308532', '#86cd32', '#f4fe87']
    for (let i = 0; i < 18; i++) {
      const a = (i / 17 - 0.5) * 2.63
      at(
        100 + Math.sin(a) * 21,
        179,
        0.56 + rand() * 0.43,
        () => {
          p('M0 0Q-33 -39 0 -75Q27 -40 0 0', grad(-6, -70, 11, -12, lg[3], lg[2], lg[1]), lg[0], 2.7)
          line('M0 -5Q-6 -24 -2 -54', lg[0], 2.5)
        },
        a
      )
    }
    for (const [x, y, s, i] of [
      [51, 138, 0.88, 1],
      [124, 95, 1, 2],
      [79, 104, 1.15, 0],
      [111, 137, 1.5, 1],
      [151, 142, 0.77, 0],
      [78, 157, 0.95, 2],
    ])
      blossom(x, y, s, flower[i])
    shine(158, 99, 1.1, '#fffdd3')
  }
  function rock(x, y, s, sy = s) {
    const [ink, dark, mid, hi, light] = stone
    at(
      x,
      y,
      s,
      () => {
        p(
          'M-64 -9L-57 -36Q-56 -43 -47 -47L-29 -56L5 -59L29 -49L49 -47L64 -21L60 -7Q27 8 -32 1Z',
          grad(-28, -53, 31, 2, hi, mid, dark),
          ink,
          3
        )
        p('M-56 -37L-29 -54L7 -57L29 -47L49 -45L30 -32L-4 -24L-32 -34Z', hi)
        p('M-4 -24L28 -31L47 -44L36 -21L45 -6L5 -1L-9 -7Z', dark)
        p('M-61 -11L-54 -34L-35 -32L-45 -28L-53 -14Z', hi)
        line('M-54 -36L-32 -34L-5 -25L29 -32M-34 -50L-14 -54', light, 3)
        line('M4 -4L6 -11L2 -15L4 -21M38 -13L32 -19L38 -24', ink, 1.7)
        if (snow)
          p(
            'M-59 -36Q-42 -67 -5 -63Q15 -66 38 -53Q64 -49 43 -36Q25 -32 24 -23Q18 -16 13 -25Q3 -21 -10 -24Q-31 -15 -34 -29Q-60 -25 -59 -36',
            vert(-53, -20, '#fff', frost[2], frost[1])
          )
      },
      0,
      sy
    )
  }
  function crystal(x, y, s, a, colors = gem) {
    const [dark, mid, hi] = colors
    at(
      x,
      y,
      s,
      () => {
        glow(0, -52, 46, mid + '66')
        p('M-15 -10L-19 -72L0 -101L19 -73L15 -12L1 0Z', vert(-87, 0, hi, mid, dark), dark, 2.7)
        p('M-18 -72L0 -100L-3 -65Z', '#fff')
        p('M0 -100L-3 -65L18 -73Z', hi)
        p('M-3 -65L18 -72L14 -13L0 -2Z', vert(-70, -8, mid, dark, mid))
        p('M-18 -70L-4 -64L-2 -47L-16 -36Z', hi)
        p('M-16 -25L16 -56L16 -50L-16 -18Z', '#ffffff77')
        line('M-16 -71L-3 -64L16 -71M-4 -63L-2 -14M-16 -65L-15 -43', '#ffffffd9', 2)
        shine(-8, -72, 1.42)
      },
      a
    )
  }
  function boulders() {
    shade(100, 180, 98, 20)
    tuft(63, 135, 1.55)
    if (snow || night) {
      crystal(118, 166, 1, -0.03)
      crystal(137, 164, 0.67, 0.51)
    } else rock(105, 171, 1.06, 1.44)
    rock(62, 184, 0.78, 0.88)
    tuft(143, 165, 1)
    rock(129, 189, 0.43, 0.4)
    rock(176, 183, 0.24)
    blossom(143, 156, 0.68, flower[1])
  }
  function crag(x, y, s, sy = s) {
    const [ink, dark, mid, hi, light] = stone
    at(
      x,
      y,
      s,
      () => {
        p(
          'M-69 -11L-51 -46L-43 -81L-33 -90L-31 -104L-13 -149Q-7 -157 6 -155L18 -146L26 -117L35 -111L43 -76L53 -67L57 -40L72 -12Q46 6 -21 0Z',
          grad(-40, -100, 49, -43, hi, mid, dark),
          ink,
          3
        )
        p(
          'M5 -153L18 -144L26 -115L33 -110L42 -76L51 -65L56 -39L68 -12L24 -4L12 -35L19 -55L5 -61L7 -71L0 -100Z',
          vert(-125, -4, dark, ink)
        )
        p(
          'M-58 -22L-43 -63L-39 -80L-31 -87L-28 -104L-11 -147L1 -152L-9 -96L-21 -90L-25 -53L-42 -48Z',
          vert(-148, -28, light, hi, mid)
        )
        p('M-19 -11L-2 -55L-3 -73L9 -55L6 -37L13 -15L0 -9Z', mid)
        p('M-52 -33L-29 -46L-23 -89L-11 -95L-28 -33Z', ink + '84')
        p('M13 -126L27 -107L28 -76L38 -63L32 -53Z', mid)
        line('M-29 -99L-13 -144L-6 -149M-47 -59L-39 -78L-34 -83', light, 2)
        line('M33 -74L29 -56L38 -51L41 -38M-15 -41L-8 -62L-10 -70', ink, 2.3)
        if (!w) {
          p(
            'M-37 -80Q-44 -86 -33 -103L-19 -141Q-13 -163 4 -158Q19 -158 23 -131L30 -120Q46 -102 35 -93L31 -104L26 -81L20 -92L11 -85L5 -108Q-4 -103 -12 -109L-19 -91L-21 -101Z',
            grad(-24, -148, 30, -90, leaves[4], leaves[3], leaves[2], leaves[1]),
            leaves[0],
            2
          )
          line('M-28 -112L-15 -146L-7 -153', leaves[4], 3)
          tuft(0, -147, 0.64)
          tuft(-14, -128, 0.58)
          tuft(13, -119, 0.61)
          tuft(-24, -106, 0.47)
          tuft(-30, -75, 0.36)
          tuft(34, -61, 0.39)
          line('M23 -95Q21 -70 26 -76Q29 -80 30 -90M-21 -108Q-17 -75 -14 -83L-11 -93', leaves[0], 2)
        }
        if (snow) {
          p(
            'M-38 -84L-34 -99L-15 -149Q-7 -162 7 -157L20 -147L29 -119L35 -115L43 -76L25 -92L19 -84L7 -101L0 -89L-7 -94L-30 -78L-28 -95Z',
            grad(-16, -122, 23, -97, '#fff', '#f4ffff', '#a7dff7', '#70b9e3'),
            '#6e97cb',
            1.9
          )
          p('M5 -153L18 -145L24 -122L18 -124L24 -96L9 -114Z', '#8dd3f0')
          line('M-28 -101L-12 -145L-5 -150', '#fff', 3.5)
        }
        for (let i = 0; i < 16; i++) {
          const tx = rand() * 82 - 41,
            ty = -rand() * 43 - 11
          line(`M${tx} ${ty}l3 -5`, i % 2 ? ink + '55' : hi + '99', 1.6)
        }
      },
      0,
      sy
    )
  }
  function mountain() {
    shade(100, 179, 99, 21)
    if (night) {
      crystal(60, 150, 0.93, -0.22)
      crystal(125, 148, 1.18, 0.24)
      crag(97, 167, 0.95, 0.71)
      crystal(90, 132, 1.17, -0.06)
    } else {
      crag(58, 171, 0.72, 0.67)
      crag(142, 166, 0.76, 0.84)
      crag(102, 173, 0.93, 1.02)
    }
    rock(57, 174, 0.54, 0.81)
    rock(148, 180, 0.62, 0.76)
    if (w) crystal(143, 156, 0.54, 0.31)
    tuft(64, 163, 0.76)
    tuft(98, 162, 0.84)
    if (snow) {
      pine(36, 182, 0.38)
      pine(75, 185, 0.29)
      pine(157, 182, 0.39)
    } else {
      tree(36, 180, 0.39)
      tree(155, 176, 0.33)
      tuft(120, 173, 0.61)
    }
    rock(81, 184, 0.37)
    rock(114, 189, 0.24)
    rock(171, 185, 0.2)
  }
  // Stacked basalt columns around the lip of a spring or crater.
  function pillar(x, y, s, sy) {
    const [ink, dark, mid, hi, light] = stone
    at(
      x,
      y,
      s,
      () => {
        p(
          'M-20 -7L-23 -62L-26 -72L-24 -94L-12 -100L18 -98L24 -92L19 -28L23 -8L-1 0Z',
          grad(-24, 0, 23, 0, hi, mid, dark, ink),
          ink,
          2.2
        )
        p('M-24 -92L-13 -98L17 -97L23 -92L5 -85L-10 -85Z', hi)
        p('M-23 -89L-12 -84L-8 -31L-16 -21L-17 -55L-21 -66Z', hi + '86')
        line('M-20 -91L-9 -86L5 -86L18 -91', light, 1.7)
        line('M5 -84L4 -61L11 -54L8 -39M-16 -43L-11 -46L-13 -58', ink, 1.4)
      },
      0,
      sy
    )
  }
  function cloud(x, y, s, col) {
    at(x, y, s, () => {
      p(
        'M-32 3Q-33 -6 -25 -5Q-26 -15 -15 -14Q-5 -31 11 -17Q23 -18 24 -9Q38 -7 30 5Q24 12 12 8Q0 17 -10 10Q-27 14 -32 3',
        vert(-16, 10, ...col)
      )
      p('M-29 1Q-31 -5 -23 -4Q-24 -15 -13 -11Q-4 -29 10 -15Q-1 -18 -5 -8Q-11 -11 -15 -5Q-22 -8 -22 0Z', col[0])
    })
  }
  function cascade(x, y, s, h, colors, ice = false) {
    const [dark, mid, hi] = colors
    at(
      x,
      y,
      s,
      () => {
        p(
          'M-24 3Q-25 -2 -18 -5Q0 -9 19 -5Q26 -2 24 5Q20 49 33 96L9 103L-31 97Q-19 49 -24 3',
          grad(-25, 0, 27, 0, mid, hi, mid, dark, mid, hi),
          dark,
          1.4
        )
        p('M-23 7Q-29 -9 1 -7Q28 -9 24 9Q11 0 -23 7', vert(-5, 7, '#fff', hi, '#ffffff55'))
        p('M-21 0Q-15 -4 -11 -3Q-7 58 -18 97L-29 96Q-16 54 -21 0', vert(1, 94, '#fff', '#ffffff44', '#ffffffcb'))
        for (let i = 0; i < 13; i++) {
          const xx = -20 + rand() * 40,
            yy = rand() * 71
          line(`M${xx} ${yy}q0 13 ${xx / 9} ${10 + rand() * 14}`, i % 3 ? '#ffffff95' : hi, 1 + rand() * 1.4)
        }
        if (ice) {
          for (let i = -20; i < 22; i += 7) {
            const d = rand() * 39 + 10
            p(`M${i - 5} 0l5 ${d}L${i + 4} 0Z`, vert(0, d, '#fff', hi, '#fff'))
          }
        }
        p('M-29 92Q-42 81 -24 89Q-31 71 -17 85Q-13 78 -9 87Q4 78 12 87Q22 67 23 87Q44 79 29 95Z', hi)
        cloud(1, 96, 1.1, ['#ffffff', '#dcffff', hi])
        for (let i = 0; i < 8; i++) oval((rand() - 0.5) * 75, 80 + rand() * 17, 1.4, 1.8, '#fff')
      },
      0,
      h / 100
    )
  }
  function pool() {
    oval(103, 167, 71, 24, vert(153, 189, gem[0], gem[1], gem[2]), stone[0], 1.5)
    oval(94, 163, 56, 18, vert(144, 179, gem[1], gem[0]))
    line('M45 172Q56 183 94 183M66 166Q92 175 122 170M111 186Q147 185 159 174M113 176L129 175', gem[2], 2)
    for (let i = 0; i < 13; i++) oval(56 + rand() * 86, 165 + rand() * 17, rand() * 3 + 0.4, 0.65, '#edffff')
  }
  function waterfall() {
    shade(100, 174, 100, 26)
    crag(116, 136, 0.68, 0.73)
    if (snow) {
      crystal(68, 116, 0.85, -0.26)
      crystal(134, 111, 0.89, 0.42)
      crystal(96, 114, 1.02)
    } else {
      palm(71, 83, 0.37)
      palm(130, 68, 0.32)
      tuft(111, 53, 0.79)
      tuft(65, 67, 0.81)
    }
    for (const [x, y, s, h] of [
      [48, 154, 0.9, 0.76],
      [148, 156, 0.94, 0.86],
      [119, 153, 1.1, 1.01],
      [78, 144, 1.23, 0.84],
      [35, 156, 0.69, 0.52],
      [164, 163, 0.65, 0.51],
    ])
      pillar(x, y, s, h)
    pool()
    rock(109, 136, 0.72, 1.2)
    rock(54, 151, 0.47, 0.69)
    for (const [x, y, s] of [
      [55, 74, 0.45],
      [83, 66, 0.77],
      [122, 57, 0.71],
      [143, 74, 0.56],
      [156, 85, 0.54],
      [42, 100, 0.49],
    ]) {
      if (snow) rock(x, y, s * 0.5, s * 0.45)
      else tuft(x, y, s)
    }
    if (snow) {
      // An ice cave opens between two frozen falls.
      cascade(67, 78, 0.57, 88, gem, true)
      cascade(142, 79, 0.53, 86, gem, true)
      p(
        'M64 159L70 95L80 78L103 66L127 77L135 99L139 157Z',
        grad(68, 83, 133, 162, '#defeff', '#54cfff', '#6376bc', '#27428b'),
        stone[0],
        2.4
      )
      p(
        'M80 151L81 100L103 79L123 101L125 151Z',
        vert(81, 153, '#161950', '#193790', '#2b8dd3', '#8ce8ff'),
        gem[0],
        3
      )
      p('M82 103L103 80L122 101L122 108L100 97L90 106L80 134Z', '#181945')
      p(
        'M63 97L71 77L87 71L100 61L123 70L139 86L142 99L130 92L129 105L120 84L110 92L101 75L92 88L90 81L80 95L78 115L74 95Z',
        vert(72, 103, '#fff', '#befcff', '#4db6ed'),
        frost[0],
        1.5
      )
      line('M69 88L76 79L86 76M95 70L102 65L115 72', '#fff', 3)
      oval(102, 151, 28, 5, '#4acfff')
      oval(102, 151, 18, 3, '#affbff')
      glow(102, 124, 35, '#3cffffb3')
      crystal(102, 140, 0.36, 0, ['#65ebff', '#b9feff', '#fff7ce'])
      shine(108, 117, 0.67)
      line('M85 157L111 157M91 161L119 161', '#aaffff', 1.3)
    } else {
      cascade(118, 57, 0.56, 69, gem)
      oval(88, 109, 39, 9, vert(99, 118, gem[2], gem[0]), gem[0], 2)
      cascade(78, 71, 0.58, 38, gem)
      cascade(90, 110, 0.84, 55, gem)
      cascade(137, 124, 0.48, 41, gem)
    }
    rock(156, 166, 0.38, 0.44)
    rock(47, 170, 0.48, 0.5)
    rock(32, 182, 0.28)
    rock(65, 185, 0.21)
    rock(157, 182, 0.31)
    rock(135, 190, 0.16)
    if (snow) {
      for (const [x, y, s, a] of [
        [45, 133, 0.53, -0.42],
        [57, 132, 0.44, 0.13],
        [144, 123, 0.33, 0.52],
        [133, 135, 0.53, 0.41],
        [147, 173, 0.35, -0.23],
        [167, 175, 0.48, 0.21],
      ])
        crystal(x, y, s, a)
      pine(33, 164, 0.39)
      pine(168, 152, 0.4)
    } else {
      palm(36, 163, 0.41)
      tree(163, 155, 0.36)
      for (const [x, y, s] of [
        [58, 105, 0.47],
        [128, 130, 0.38],
        [38, 150, 0.62],
        [55, 156, 0.45],
        [156, 160, 0.41],
        [178, 168, 0.4],
        [37, 174, 0.34],
      ])
        tuft(x, y, s)
      for (const [x, y] of [
        [36, 144],
        [42, 146],
        [60, 100],
        [126, 127],
        [174, 164],
        [179, 160],
      ])
        blossom(x, y, 0.2, flower[1])
    }
    for (const [x, y] of [
      [110, 77],
      [80, 146],
      [124, 177],
      [56, 168],
      [93, 96],
    ])
      shine(x, y, 0.52)
  }
  function volcano() {
    const [ink, dark, mid, hi] = stone
    shade(100, 177, 98, 21)
    const smoke = ['#fff5d6', '#efb278', '#b26470']
    cloud(138, 26, 0.89, smoke)
    cloud(112, 31, 1.04, smoke)
    cloud(94, 45, 0.72, smoke)
    crag(51, 161, 0.59, 0.54)
    crag(153, 169, 0.61, 0.52)
    p(
      'M20 161L45 119L54 99L62 94L72 64Q94 55 127 64L137 88L148 101L153 123L181 161Q149 185 91 184Q36 181 20 161Z',
      grad(45, 87, 145, 155, hi, mid, dark, ink),
      ink,
      2
    )
    p('M23 162L46 121L55 103L63 96L73 67L83 77L66 132L53 135L45 159Z', mid)
    p('M33 156L58 114L53 131Z M58 107L73 82L67 105Z', hi)
    p('M128 69L137 95L146 104L158 135L175 157L140 148L124 112L110 108L114 74Z', ink)
    p('M95 74L110 75L106 118L125 144L88 135Z', dark)
    p('M95 93L92 126L84 132L76 159L66 148Z', hi)
    glow(101, 73, 59, '#ff5638db')
    const streams = [
      ['M90 70Q73 95 74 110L62 117L62 127L47 151L47 160', 5],
      ['M116 71Q130 85 129 101L145 118L147 136L164 152', 4],
      ['M101 72Q104 90 97 103Q90 116 99 128L108 137L89 152Q76 170 110 175L128 182', 10],
      ['M101 98L104 112L120 124L131 147', 2],
      ['M94 154L79 147L68 156L55 156', 2],
    ]
    for (const [d, width] of streams) {
      line(d, '#de331a', width + 2)
      line(d, '#ff8200', width)
      line(d, '#fff462', width * 0.54)
    }
    p(
      'M71 64Q90 54 128 62Q141 65 137 83Q134 88 131 79Q127 68 123 80Q116 86 113 76Q108 72 106 86Q102 94 96 82Q91 77 89 86Q84 95 81 80Q75 71 72 85Q61 97 71 64Z',
      vert(66, 93, '#ffeda2', '#ff9115', '#fc4022'),
      '#eb3d10',
      1.2
    )
    oval(100, 64, 30, 8, '#b33922', '#ffac10', 2)
    oval(100, 65, 28, 6.4, vert(60, 72, '#ff680f', '#ffbf29', '#ffff8a'))
    glow(100, 62, 31, '#ffbc2b')
    p(
      'M81 65Q83 58 75 42Q92 50 92 58Q92 34 105 27Q102 42 109 51Q117 40 132 42Q116 48 117 64Z',
      vert(32, 63, '#f34214', '#ff6e05', '#ffee20')
    )
    p('M86 66Q86 58 83 54Q91 56 94 61Q94 49 101 43Q102 53 109 59Q113 55 118 54L113 65Z', '#fffcc0')
    for (let i = 0; i < 24; i++) {
      const x = 101 + (rand() - 0.5) * 99,
        y = 18 + rand() * 50
      glow(x, y, 6, '#ffb324')
      oval(x, y, 0.8 + rand(), 1.3 + rand() * 1.6, '#fff94e', '#fc4d0e', 0.9, (x - 100) * 0.021)
    }
    for (const [x, y, s, h] of [
      [35, 161, 0.68, 0.41],
      [52, 169, 0.56, 0.31],
      [133, 173, 0.67, 0.34],
      [162, 178, 0.79, 0.52],
      [179, 166, 0.41, 0.3],
    ])
      pillar(x, y, s, h)
    for (const [x, y, s] of [
      [31, 171, 0.32],
      [58, 181, 0.5],
      [144, 184, 0.31],
      [176, 182, 0.24],
      [78, 187, 0.29],
    ])
      rock(x, y, s)
    crystal(45, 173, 0.38, -0.13)
    crystal(53, 169, 0.24, 0.42)
    crystal(165, 168, 0.46, 0.28)
    crystal(147, 174, 0.29, -0.45)
    tuft(27, 167, 0.51)
    tuft(62, 170, 0.4)
    tuft(166, 176, 0.44)
    oval(114, 183, 25, 5, '#ff690e', '#e02a1a', 1)
    oval(117, 182, 16, 2.5, '#fffa4e')
    glow(119, 181, 17, '#ff972999')
  }
  function skyIsland() {
    shade(100, 187, 72, 12)
    glow(100, 91, 90, '#988fffbb')
    // A gilded crescent with a small satellite inside its orbit.
    glow(92, 54, 54, '#fba9d988')
    p(
      'M115 12C54 9 50 83 108 83Q135 82 146 59C92 83 75 32 115 12',
      vert(16, 77, '#fffdea', '#ffe580', '#ffaf3d'),
      '#e18552',
      2.5
    )
    line('M103 15C65 22 57 71 103 79', '#ffffcf', 2)
    shine(121, 40, 1.87, '#ffe456')
    shine(121, 40, 1.21)
    glow(121, 40, 22, '#fffaa48a')
    line('M54 91Q19 80 38 54Q43 47 62 43M144 39Q173 54 160 76', '#f3d4ffaf', 1.1)
    for (const [x, y, s] of [
      [35, 62, 1],
      [50, 37, 0.51],
      [157, 51, 0.87],
      [143, 21, 0.47],
      [87, 32, 0.48],
      [59, 69, 0.68],
    ])
      shine(x, y, s, '#fff9d3')
    p(
      'M34 111L168 110L155 130L143 132L135 149L121 149L102 178L85 162L79 149L67 150L54 128L43 125Z',
      grad(71, 121, 109, 167, stone[2], stone[1], stone[0]),
      stone[0],
      2
    )
    p('M38 109L66 112L69 143L53 125L43 124Z M77 127L84 134L95 166L84 156Z', stone[3])
    p('M143 118L149 122L130 146L121 144L103 175L115 130Z', stone[0])
    line('M70 123L73 137L76 140M96 145L100 162M127 132L128 141', stone[3], 1.3)
    crystal(109, 147, 0.23, 3.3)
    crystal(138, 126, 0.17, 3.45)
    oval(100, 111, 69, 19, vert(93, 133, '#91bffd', '#985edd', '#6631a3'), stone[0], 2)
    oval(100, 106, 65, 15, vert(93, 121, '#ffb6ff', '#ec88f4', '#c481ff'), leaves[0], 1.7)
    oval(99, 106, 50, 10, '#7152cd', '#ffb4fe', 1.7)
    oval(99, 106, 42, 6, '#68cfff', '#ecf2ff', 1.5)
    tree(53, 109, 0.38)
    tree(146, 102, 0.39)
    rock(113, 102, 0.4, 0.39)
    crystal(101, 107, 0.61, -0.12, ['#4134aa', '#6e8cfe', '#a6faff'])
    crystal(82, 111, 0.31, -0.49)
    crystal(111, 110, 0.39, 0.38)
    for (const [x, y, s] of [
      [45, 112, 0.52],
      [66, 116, 0.36],
      [129, 115, 0.4],
      [156, 111, 0.49],
    ])
      tuft(x, y, s)
    cascade(87, 116, 0.31, 40, ['#7650ed', '#7dceff', '#c6ffff'])
    cascade(125, 119, 0.21, 18, ['#7650ed', '#7dceff', '#c6ffff'])
    const mist = ['#fff4ff', '#dfd9ff', '#94aef4']
    cloud(60, 156, 0.69, mist)
    cloud(85, 159, 0.58, mist)
    cloud(133, 144, 0.44, mist)
    for (const [x, y, s] of [
      [26, 135, 0.13],
      [170, 130, 0.18],
      [152, 153, 0.09],
    ]) {
      rock(x, y, s, s * 1.31)
      crystal(x, y - s * 40, s * 0.8, 0.12)
    }
    for (const [x, y] of [
      [41, 117],
      [67, 89],
      [132, 120],
      [164, 78],
      [138, 172],
      [80, 174],
      [111, 96],
    ])
      shine(x, y, 0.7, '#fff7b2')
  }
  return {
    tree: paint(256, () => {
      shade()
      tree(100, 183, 1)
    }),
    grove: paint(320, grove),
    rock: paint(224, boulders),
    flower: paint(160, bouquet),
    peak: paint(480, mountain),
    wonder: paint(768, [waterfall, volcano, waterfall, skyIsland][w]),
  }
}
