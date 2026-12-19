import * as T from 'three'

// Triplanar microtexture in local coordinates. It follows the wheels and fork
// even when the camera moves. Quantized GLB vertex positions use a node scale.
function addGrain(material, scale, strength, frequency) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vSurface;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vSurface=position*' + (scale * frequency).toFixed(7) + ';',
      )
    shader.fragmentShader =
      'varying vec3 vSurface;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
     #include <normal_fragment_maps>
     vec3 gran=fract(floor(vSurface)*vec3(.1031,.1030,.0973));
     gran+=dot(gran,gran.yxz+33.33);
     gran=fract((gran.xxy+gran.yzz)*gran.zyx)-.5;
     normal=normalize(normal+gran*${strength.toFixed(5)});
   `,
      )
  }
  material.customProgramCacheKey = () => [scale, strength, frequency].join(':')
}

export function finishModel(model) {
  const cache = new Map()
  model.traverse((part) => {
    if (!part.isMesh) return
    const old = part.material
    if (cache.has(old)) {
      part.material = cache.get(old)
      return
    }
    const name = old.name
    let m = old
    if (['Iris', 'Grape', 'Nylon', 'Smoke'].includes(name)) {
      m = new T.MeshPhysicalMaterial()
      T.MeshStandardMaterial.prototype.copy.call(m, old)
      m.clearcoat = name === 'Nylon' ? 0.29 : 0.74
      m.clearcoatRoughness = name === 'Nylon' ? 0.26 : 0.125
      m.roughness = name === 'Nylon' ? 0.32 : 0.26
      m.metalness = name === 'Nylon' ? 0.025 : 0.095
      if (name === 'Nylon') m.color.set('#6723c8')
      if (name === 'Iris') m.color.set('#7f3aed')
    }
    if (name === 'Hi-vis' || name === 'Volt') m.color.set('#c6ff34')
    if (name === 'Nylon') addGrain(m, part.scale.x, 0.028, 870)
    if (['Rubber', 'Leather', 'Street compound', 'Harness'].includes(name))
      addGrain(m, part.scale.x, 0.046, 710)
    if (name === 'Daylight') m.emissiveIntensity = 5.5
    part.material = m
    cache.set(old, m)
    if (m !== old) old.dispose()
  })
}
