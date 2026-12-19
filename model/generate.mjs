import { Ray, Vector3, DoubleSide, Float32BufferAttribute } from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MeshBVH } from 'three-mesh-bvh'
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { chassis } from './chassis.mjs'
import { cargo } from './box.mjs'
import { group, collapse } from './parts.mjs'

const root = group('RF01')
chassis(root)
cargo(root)
collapse(root)
const meshes = []
root.traverse((o) => {
  if (o.isMesh) meshes.push(o)
})
console.log(
  meshes.length,
  'meshes,',
  meshes.reduce((n, m) => n + m.geometry.index.count / 3, 0),
  'triangles',
)

// Bake short-range ambient occlusion into vertex colors once at build time.
function bake(samples) {
  const scene = mergeGeometries(meshes.map((m) => m.geometry.clone().applyMatrix4(m.matrixWorld)))
  const bvh = new MeshBVH(scene)
  const ray = new Ray(),
    normal = new Vector3()
  const directions = Array.from({ length: samples }, (_, i) => {
    const y = (2 * (i + 0.5)) / samples - 1,
      r = Math.sqrt(1 - y * y)
    return new Vector3(r * Math.cos(i * 2.39996), y, r * Math.sin(i * 2.39996))
  })
  for (const m of meshes) {
    if (['Daylight', 'Screenprint', 'Hi-vis'].includes(m.material.name)) continue
    const geo = m.geometry
    const colors = []
    for (let i = 0; i < geo.attributes.position.count; i++) {
      normal.fromBufferAttribute(geo.attributes.normal, i).transformDirection(m.matrixWorld)
      ray.origin
        .fromBufferAttribute(geo.attributes.position, i)
        .applyMatrix4(m.matrixWorld)
        .addScaledVector(normal, 0.0012)
      let shadow = 0
      for (const dir of directions) {
        ray.direction.copy(dir).add(normal).normalize()
        const hit = bvh.raycastFirst(ray, DoubleSide, 0.0003, 0.095)
        if (hit) shadow += 1 - hit.distance / 0.095
      }
      const v = Math.max(0.16, 1 - (0.94 * shadow) / samples)
      colors.push(v, v, v)
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  }
}
if (!process.argv.includes('--fast')) bake(28)
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}
const data = await new GLTFExporter().parseAsync(root, { binary: true, trs: true })
const tmp = mkdtempSync(join(tmpdir(), 'reactfood-'))
const src = join(tmp, 'raw.glb')
try {
  writeFileSync(src, new Uint8Array(data))
  execFileSync(
    process.execPath,
    [
      'node_modules/gltfpack/cli.js',
      '-i',
      src,
      '-o',
      'src/assets/rf01.glb',
      '-cc',
      '-kn',
      '-km',
      '-vp',
      '16',
      '-vn',
      '10',
    ],
    { stdio: 'inherit' },
  )
} finally {
  rmSync(src, { force: true })
  rmSync(tmp, { recursive: true })
}
