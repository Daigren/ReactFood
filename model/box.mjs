import { Shape, ShapePath, ShapeGeometry, DoubleSide } from 'three'
import { openSync } from 'fontkit'
import { group, mesh, grid, box, tube, signs, paint, trim, satin, steel, lime } from './parts.mjs'
const vinyl = paint('Nylon', 0x6830c9, 0.3, 0.07)
const braid = paint('Binding', 0x1b1524, 0.38, 0.09)
const white = paint('Screenprint', 0xffffff, 0.5, 0, 0.24)
const tape = paint('Hi-vis', 0xc6ff34, 0.55, 0, 0.17)
const webbing = paint('Harness', 0x462685, 0.52)

function logo(g) {
  const font = openSync(
    'node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2',
  ).getVariation({ wght: 850 })
  const run = font.layout('reactfood')
  const s = 0.257 / (run.advanceWidth - 8 * 45)
  let offset = -0.116
  run.glyphs.forEach((glyph, i) => {
    const path = new ShapePath()
    for (const cmd of glyph.path.commands)
      if (cmd.command !== 'closePath') path[cmd.command](...cmd.args)
    const geo = new ShapeGeometry(path.toShapes(false), 7)
    geo.scale(s, s, s)
    mesh(g, white, geo, [offset, -0.023, 0])
    offset += (run.positions[i].xAdvance - 45) * s
  })
  const bolt = new Shape()
  bolt.moveTo(-0.137, 0.047)
  for (const [x, y] of [
    [-0.182, -0.006],
    [-0.156, -0.006],
    [-0.167, -0.047],
    [-0.123, 0.01],
    [-0.149, 0.01],
  ])
    bolt.lineTo(x, y)
  mesh(g, tape, new ShapeGeometry(bolt))
}

// Soft vinyl sidewalls with folds concentrated near the stitched corners.
function panel(g, side) {
  const face = group('Panel' + side, g)
  face.rotation.y = (side * Math.PI) / 2
  const fabric = grid(
    74,
    57,
    (u, v) => {
      const x = (u - 0.5) * 0.434,
        y = v * 0.364 + 0.022
      const edge = Math.pow(Math.abs(2 * u - 1), 2)
      const hem = Math.pow(Math.abs(2 * v - 1), 4)
      const crease =
        Math.sin(26 * u + 19 * v + 1.5 * Math.sin(8 * v + 2 * u)) +
        0.59 * Math.sin(43 * u - 12 * v + Math.cos(14 * u + 11 * v)) +
        0.18 * Math.cos(63 * u + 13 * v)
      const stretch = Math.sin(77 * u + 9 * v) + 0.55 * Math.cos(123 * u - 8 * v)
      const rounding = Math.sin(Math.PI * u) * Math.sin(Math.PI * v)
      const depth =
        0.235 +
        0.007 * rounding +
        0.0028 * crease * edge * Math.sin(Math.PI * v) +
        0.00085 * stretch * hem +
        0.00052 * Math.sin(13 * u + 8 * v)
      return [x, y, depth]
    },
    false,
  )
  mesh(face, vinyl, fabric)
  box(face, braid, [0, 0.02, 0.236], [0.448, 0.028, 0.012], 0.006)
  box(face, tape, [0, 0.348, 0.24], [0.45, 0.02, 0.006], 0.002)
  box(face, steel, [0, 0.434, 0.245], [0.442, 0.014, 0.004], 0.001)
  for (const s of signs) {
    tube(
      face,
      braid,
      [
        [s * 0.21, 0.014, 0.225],
        [s * 0.22, 0.029, 0.23],
        [s * 0.22, 0.31, 0.23],
        [s * 0.22, 0.387, 0.23],
      ],
      0.006,
    )
  }
  for (const s of signs) {
    tube(
      face,
      trim,
      [
        [s * 0.21, 0.014, 0.235],
        [s * 0.22, 0.032, 0.236],
        [s * 0.22, 0.21, 0.237],
        [s * 0.22, 0.374, 0.237],
        [s * 0.207, 0.39, 0.237],
      ],
      0.0054,
    )
  }
  box(face, trim, [0, 0.396, 0.242], [0.456, 0.009, 0.006], 0.003)
  box(face, braid, [0, 0.412, 0.245], [0.444, 0.006, 0.007], 0.003)
  box(face, trim, [0, 0.025, 0.241], [0.444, 0.007, 0.005], 0.002)
  if (side % 2 === 0) logo(group('Print' + side, face, [0, 0.2, 0.2445]))
}

export function cargo(parent) {
  const g = group('Carrier', parent, [0.621, 0.752, 0])
  box(g, trim, [0, 0.024, 0], [0.473, 0.044, 0.473], 0.017)
  box(g, vinyl, [0, 0.215, 0], [0.452, 0.41, 0.452], 0.016, undefined, 5)
  for (let i = 0; i < 4; i++) panel(g, i)
  for (const x of signs)
    for (const z of signs) {
      tube(
        g,
        trim,
        [
          [x * 0.228, 0.041, z * 0.222],
          [x * 0.228, 0.201, z * 0.224],
          [x * 0.228, 0.394, z * 0.223],
        ],
        0.007,
      )
      box(g, lime, [x * 0.221, 0.347, z * 0.22], [0.044, 0.02, 0.044], 0.009)
    }
  box(g, trim, [0, 0.392, 0], [0.48, 0.027, 0.48], 0.013)
  box(g, braid, [0, 0.405, 0], [0.485, 0.022, 0.485], 0.011)
  box(g, vinyl, [0, 0.44, 0], [0.487, 0.076, 0.487], 0.025, undefined, 6)
  box(g, braid, [0, 0.467, 0], [0.468, 0.012, 0.468], 0.006)
  box(g, vinyl, [0, 0.47, 0], [0.46, 0.019, 0.461], 0.009)
  for (const s of signs) {
    // Tape wraps from both edges of the lid to the side band.
    box(g, lime, [s * 0.148, 0.482, 0], [0.034, 0.006, 0.467], 0.003)
    for (const d of signs) {
      box(g, tape, [s * 0.148, 0.411, d * 0.247], [0.032, 0.119, 0.009], 0.003)
      box(g, tape, [s * 0.148, 0.474, d * 0.238], [0.034, 0.026, 0.007], 0.003, [-d * 0.78, 0, 0])
      box(g, steel, [s * 0.188, 0.38, d * 0.243], [0.012, 0.037, 0.006], 0.002, [0, 0, s * 0.22])
    }
    const strap = group('Strap' + s, g, [0, 0, 0.122 * s])
    const points = [
      [-0.236, 0.397, 0],
      [-0.266, 0.355, 0],
      [-0.292, 0.242, 0],
      [-0.283, 0.14, 0],
      [-0.244, 0.065, 0],
      [-0.236, 0.02, 0],
    ]
    // A broad padded harness with bound edges, sliders and load straps.
    for (const z of [-0.018, -0.009, 0, 0.009, 0.018])
      tube(
        strap,
        webbing,
        points.map(([x, y]) => [x, y, z]),
        0.0095,
        32,
        8,
      )
    for (const d of signs)
      tube(
        strap,
        trim,
        points.map(([x, y]) => [x, y, d * 0.028]),
        0.0045,
      )
    box(strap, satin, [-0.304, 0.193, 0], [0.007, 0.021, 0.059], 0.003, [0, 0, 0.104])
    box(strap, trim, [-0.279, 0.096, 0], [0.029, 0.05, 0.058], 0.008, [0, 0, 0.46])
    for (const y of [0.083, 0.101])
      box(
        strap,
        tape,
        [-0.296 + (y - 0.083) * -0.42, y, 0],
        [0.006, 0.011, 0.036],
        0.002,
        [0, 0, 0.46],
      )
    const tail = [
      [-0.266, 0.076, 0],
      [-0.235, 0.035, 0.038 * s],
      [-0.209, 0.011, 0.063 * s],
      [-0.171, -0.051, 0.045 * s],
      [-0.167, -0.121, 0.028 * s],
    ]
    for (const d of [-1, 0, 1])
      tube(
        strap,
        tape,
        tail.map(([x, y, z]) => [x + d * 0.004, y, z + d * 0.004]),
        0.0045,
        24,
        7,
      )
    // Top carrying handle.
    tube(
      g,
      tape,
      [
        [0, 0.481, s * 0.147],
        [0, 0.49, s * 0.097],
        [0, 0.536, s * 0.052],
        [0, 0.539, 0],
      ],
      0.009,
    )
  }
  box(g, webbing, [0, 0.539, 0], [0.046, 0.024, 0.133], 0.012)
  white.side = DoubleSide
}
