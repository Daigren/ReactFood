import {
  TAU,
  grid,
  mesh,
  rod,
  disc,
  tube,
  box,
  ring,
  signs,
  repeat,
  group,
  paint,
  black,
  trim,
  satin,
  rubber,
  chrome,
  steel,
  lime,
  amber,
} from './parts.mjs'

const tire = paint('Street compound', 0x202021, 0.67),
  tread = paint('Sipes', 0x09090d, 0.81)
const rotor = paint('Brushed rotor', 0xcfd2da, 0.38, 0.84)
const polar = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z]

function tyre(g) {
  // Shape each groove as a recessed channel. The swept profile runs all the way
  // to the shoulder so the sidewall and the contact patch share a single skin.
  const profile = [
    [0.173, 0.033, 0],
    [0.179, 0.043, 0],
    [0.184, 0.049, 0],
    [0.191, 0.053, 0],
    [0.2, 0.056, 0],
    [0.211, 0.057, 0],
    [0.217, 0.0565, 0.18],
    [0.222, 0.055, 0.65],
    [0.23, 0.051, 0.96],
    [0.237, 0.046, 1],
    [0.242, 0.039, 1],
    [0.246, 0.031, 1],
    [0.248, 0.025, 1],
    [0.249, 0.021, 0.84],
    [0.247, 0.02, 0.74],
    [0.247, 0.018, 0.55],
    [0.25, 0.017, 0.54],
    [0.2505, 0.012, 0.05],
    [0.251, 0.006, 0],
    [0.251, 0, 0],
  ]
  const cross = profile.map(([r, z, h]) => [r, -z, h]).concat(profile.slice(0, -1).reverse())
  const treadBlock = [
    [0, 1],
    [0.048, 1],
    [0.079, 0.17],
    [0.108, 0],
    [0.35, 0],
    [0.45, 0],
    [0.495, 0.76],
    [0.54, 0.76],
    [0.575, 0],
    [0.64, 0],
    [0.85, 0],
    [0.943, 0],
    [0.97, 0.24],
  ]
  const blocks = 30
  mesh(
    g,
    tire,
    grid(blocks * treadBlock.length, cross.length - 1, (_, v, i, j) => {
      const [r, z, depth] = cross[j]
      const [t, d] = treadBlock[i % treadBlock.length]
      const a = Math.floor(i / treadBlock.length) + t
      const shoulder = Math.max(0, Math.min(1, 1 - Math.abs(z) / 0.057))
      const offset = 0.56 * shoulder ** 1.5 + 0.18 * Math.sign(z) * Math.min(1, Math.abs(z) * 40)
      const cut =
        0.0043 *
        d *
        depth *
        (t > 0.3 && t < 0.8 ? Math.min(1, Math.max(0, (Math.abs(z) - 0.024) * 90)) : 1)
      return polar(r - cut, ((a + offset) * TAU) / blocks, z * (1 - cut * 4))
    }),
  )
  for (const s of signs) {
    ring(g, rubber, [0, 0, 0.053 * s], 0.191, 0.0012)
    ring(g, tread, [0, 0, 0.055 * s], 0.197, 0.0008)
    ring(g, rubber, [0, 0, 0.056 * s], 0.204, 0.00065)
    repeat(18, (a) =>
      box(g, trim, polar(0.211, a, 0.057 * s), [0.005, 0.014, 0.00094], 0, [0, 0, a + 0.27]),
    )
    // Valve stem with captive cap.
    rod(g, satin, polar(0.162, 0.485, 0.021 * s), polar(0.138, 0.485, 0.03 * s), 0.003)
    rod(g, trim, polar(0.146, 0.485, 0.027 * s), polar(0.136, 0.485, 0.031 * s), 0.0042)
  }
}

function brake(g, s) {
  const z = 0.059 * s
  // Ventilated disc, slotted carrier, fasteners and hub.
  const profile = [
    [0.079, -0.002],
    [0.098, -0.002],
    [0.099, -0.001],
    [0.099, 0.001],
    [0.098, 0.002],
    [0.079, 0.002],
    [0.079, -0.002],
  ]
  mesh(
    g,
    rotor,
    grid(96, profile.length - 1, (u, v, i, j) => polar(profile[j][0], u * TAU, z + profile[j][1])),
  )
  disc(g, satin, [0, 0, z], 0.05, 0.006)
  repeat(6, (a) => {
    const arm = polar(0.065, a, z)
    box(g, steel, arm, [0.048, 0.013, 0.004], 0.001, [0, 0, a + 0.32], 1)
    disc(g, black, polar(0.041, a, z + s * 0.003), 0.0058, 0.005, 8)
    disc(g, chrome, polar(0.041, a, z + s * 0.006), 0.003, 0.002, 6)
  })
  repeat(42, (a, i) =>
    disc(g, trim, polar(0.088 + Math.sin((i * TAU) / 3) * 0.004, a, z), 0.0025, 0.0044, 9),
  )
}

export function wheel(parent, front, x) {
  const g = group(front ? 'FrontWheel' : 'RearWheel', parent, [x, 0.251, 0])
  tyre(g)
  for (const s of signs) {
    ring(g, black, [0, 0, 0.029 * s], 0.174, 0.014)
    ring(g, lime, [0, 0, 0.042 * s], 0.174, 0.0031)
    ring(g, satin, [0, 0, 0.037 * s], 0.162, 0.003)
    disc(g, black, [0, 0, 0.041 * s], 0.034, 0.025)
    disc(g, steel, [0, 0, 0.055 * s], 0.021, 0.009)
    disc(g, satin, [0, 0, 0.065 * s], 0.019, 0.011)
  }
  mesh(
    g,
    black,
    grid(80, 1, (u, v) => polar(0.161, u * TAU, (v - 0.5) * 0.064), true, true),
  )
  disc(g, black, [0, 0, 0], front ? 0.041 : 0.108, 0.084)
  repeat(6, (a) => {
    for (const s of signs) {
      box(
        g,
        black,
        polar(0.103, a + 0.135 * s, 0),
        [0.145, 0.017, 0.041],
        0.005,
        [0, 0, a + 0.235 * s],
        2,
      )
      box(
        g,
        satin,
        polar(0.105, a + 0.135 * s, 0.02),
        [0.129, 0.006, 0.003],
        0.001,
        [0, 0, a + 0.235 * s],
        1,
      )
    }
  })
  if (!front) {
    for (const s of signs) {
      ring(g, satin, [0, 0, s * 0.042], 0.093, 0.004)
      ring(g, trim, [0, 0, s * 0.042], 0.08, 0.003)
      repeat(12, (a) => disc(g, steel, polar(0.099, a, s * 0.043), 0.003, 0.003, 6))
    }
  }
  brake(g, 1)
  // Brake jaws stay on the fork while the disc spins.
  box(parent, black, [x + 0.084, 0.294, 0.063], [0.036, 0.068, 0.036], 0.01, [0, 0, 0.43])
  disc(parent, satin, [x + 0.082, 0.294, 0.083], 0.014, 0.005)
  for (const s of signs) {
    disc(parent, steel, [x, 0.251, 0.095 * s], 0.015, 0.009, 6)
    disc(parent, black, [x, 0.251, 0.101 * s], 0.008, 0.005, 8)
  }
}

export function fender(g, x, front) {
  const span = front ? 2.16 : 2.55,
    start = front ? 0.14 : 0.18
  const profile = [
    [0.255, -0.071],
    [0.267, -0.069],
    [0.277, -0.046],
    [0.282, 0],
    [0.277, 0.046],
    [0.267, 0.069],
    [0.255, 0.071],
    [0.253, 0.068],
    [0.267, 0.04],
    [0.273, 0],
    [0.267, -0.04],
    [0.253, -0.068],
    [0.255, -0.071],
  ]
  mesh(
    g,
    black,
    grid(
      56,
      profile.length - 1,
      (u, v, i, j) => {
        const [r, z] = profile[j]
        const a = start + span * u + (u - 0.5) * 0.065 * Math.cos(z * 19)
        return [x + Math.cos(a) * r, 0.251 + Math.sin(a) * r, z]
      },
      false,
    ),
  )
  for (const s of signs) {
    tube(
      g,
      satin,
      Array.from({ length: 18 }, (_, i) => {
        const a = start + (span * i) / 17
        return [x + Math.cos(a) * 0.259, 0.251 + Math.sin(a) * 0.259, s * 0.069]
      }),
      0.0028,
    )
  }
}
export function fork(g) {
  wheel(g, true, -0.55)
  fender(g, -0.55, true)
  for (const s of signs) {
    const at = (y) => [-0.55 + (y - 0.251) * 0.305, y, s * 0.085]
    for (const [y1, y2, r, m] of [
      [0.237, 0.45, 0.022, black],
      [0.434, 0.464, 0.026, trim],
      [0.465, 0.591, 0.015, chrome],
      [0.582, 0.627, 0.027, black],
      [0.622, 0.649, 0.021, satin],
    ]) {
      rod(g, m, at(y1), at(y2), r)
    }
    box(g, trim, [-0.513, 0.383, s * 0.106], [0.029, 0.085, 0.011], 0.005, [0, 0, -0.295])
    box(g, amber, [-0.513, 0.383, s * 0.112], [0.019, 0.068, 0.007], 0.0034, [0, 0, -0.295])
    rod(g, black, [-0.451, 0.544, s * 0.083], [-0.475, 0.472, s * 0.072], 0.008)
  }
  box(g, black, [-0.444, 0.606, 0], [0.067, 0.046, 0.215], 0.021, [0, 0, -0.295])
  tube(
    g,
    trim,
    [
      [-0.459, 0.806, 0.035],
      [-0.407, 0.628, 0.073],
      [-0.417, 0.486, 0.091],
      [-0.453, 0.345, 0.088],
      [-0.47, 0.316, 0.078],
    ],
    0.0048,
  )
}
