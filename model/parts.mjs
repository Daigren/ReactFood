import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export const TAU = Math.PI * 2
export const vec = (a) => new T.Vector3(...a)
export const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t)
export const signs = [-1, 1]
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn((i * TAU) / n, i))
export function paint(name, color, roughness, metalness = 0, glow = 0) {
  const m = new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: glow ? color : 0,
    emissiveIntensity: glow,
  })
  m.name = name
  return m
}
export const black = paint('Obsidian', 0x252528, 0.31, 0.53),
  satin = paint('Graphite', 0x38383f, 0.4, 0.4),
  trim = paint('Moulding', 0x18181a, 0.46),
  rubber = paint('Rubber', 0x21212a, 0.71),
  steel = paint('Machined', 0xb7bdca, 0.32, 0.86),
  chrome = paint('Chrome', 0xededf2, 0.16, 0.96),
  purple = paint('Iris', 0x7f3aed, 0.2, 0.24),
  violet = paint('Grape', 0x5920cf, 0.33, 0.15),
  lime = paint('Volt', 0xc6ff34, 0.34, 0.12),
  led = paint('Daylight', 0xf3fbff, 0.17, 0.1, 3.8),
  amber = paint('Amber', 0xff8200, 0.22, 0.35, 0.32),
  red = paint('Ruby', 0xdc1622, 0.23, 0.17, 0.3)

export function group(name, parent, pos = [0, 0, 0]) {
  const g = new T.Group()
  g.name = name
  g.position.set(...pos)
  parent?.add(g)
  return g
}
export function mesh(parent, m, geo, p = [0, 0, 0], rot = [0, 0, 0]) {
  const o = new T.Mesh(geo, m)
  o.position.set(...p)
  o.rotation.set(...rot)
  parent.add(o)
  return o
}
export function box(g, m, p, size, r = 0, rot, segments = 3) {
  return mesh(
    g,
    m,
    r ? new RoundedBoxGeometry(...size, segments, r) : new T.BoxGeometry(...size),
    p,
    rot,
  )
}
export function oval(g, m, p, sc, rot) {
  const geo = new T.SphereGeometry(1, 32, 20)
  geo.scale(...sc)
  return mesh(g, m, geo, p, rot)
}
export function rod(g, m, a, b, r1, r2 = r1, n = 24) {
  const delta = vec(b).sub(vec(a))
  const o = mesh(g, m, new T.CylinderGeometry(r2, r1, delta.length(), n), mix(a, b, 0.5))
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
  return o
}
export function tube(g, m, points, r, n = 32, sides = 10, closed = false) {
  const path = new T.CatmullRomCurve3(points.map(vec), closed)
  return mesh(g, m, new T.TubeGeometry(path, n, r, sides, closed))
}
export function ring(g, m, p, r, width, rot = [0, 0, 0], n = 72, sides = 8) {
  return mesh(g, m, new T.TorusGeometry(r, width, sides, n), p, rot)
}
export function disc(g, m, p, r, w, n = 48) {
  return rod(g, m, [p[0], p[1], p[2] - w / 2], [p[0], p[1], p[2] + w / 2], r, r, n)
}

// Connected grid. Wrap the first axis to keep painted surfaces seamless.
export function grid(u, v, fn, wrap = true, invert = false) {
  const verts = [],
    indices = [],
    n = wrap ? u : u + 1
  for (let j = 0; j <= v; j++)
    for (let i = 0; i < n; i++) {
      verts.push(...fn(i / u, j / v, i, j))
      if (i === u || j === v) continue
      const a = j * n + i,
        b = j * n + ((i + 1) % n)
      indices.push(...(invert ? [a, a + n, b, b, a + n, b + n] : [a, b, a + n, b, b + n, a + n]))
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
const power = (a, p) => Math.sign(a) * Math.pow(Math.abs(a), p)
// Each station defines height, centerline, length, width, and corner exponent.
export function shell(g, m, stations, steps = 64) {
  const geo = grid(
    steps,
    stations.length - 1,
    (u, v, i, j) => {
      const [y, x, l, w, k = 0.51] = stations[j]
      return [x + l * 0.5 * power(Math.cos(u * TAU), k), y, w * 0.5 * power(Math.sin(u * TAU), k)]
    },
    true,
    true,
  )
  return mesh(g, m, geo)
}
export function collapse(root) {
  const bins = new Map()
  root.updateMatrixWorld(true)
  root.traverse((obj) => {
    if (!obj.isMesh) return
    const parent = obj.parent,
      geo = obj.geometry
    geo.deleteAttribute('uv')
    geo.applyMatrix4(obj.matrix)
    if (!bins.has(parent)) bins.set(parent, new Map())
    const materials = bins.get(parent)
    if (!materials.has(obj.material)) materials.set(obj.material, [])
    materials.get(obj.material).push(geo.index ? geo : mergeVertices(geo, 1e-6))
  })
  for (const [parent, materials] of bins) {
    parent.remove(...parent.children.filter((c) => c.isMesh))
    for (const [mat, parts] of materials) mesh(parent, mat, mergeGeometries(parts))
  }
  root.updateMatrixWorld(true)
}
