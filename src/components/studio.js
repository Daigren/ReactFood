import { createRoute, atDistance } from './route'
import { finishModel } from './finish'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import scooterURL from '../assets/rf01.glb?url'

// Softboxes outside the camera frustum. The reflections are calculated once.
function lightRig(renderer) {
  const rig = new T.Scene()
  rig.background = new T.Color(0.048, 0.045, 0.053)
  function softbox(x, y, z, w, h, power, tint = 0xffffff) {
    const color = new T.Color(tint).multiplyScalar(power)
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    )
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
    rig.add(panel)
  }
  softbox(-3, 4, 3, 2.4, 4.7, 5.6)
  softbox(4, 4, -3, 1.5, 4, 6.8, 0xe7ddff)
  softbox(3.2, 1.5, 2, 0.48, 5, 4.8, 0xe5ebff)
  softbox(-4, 1, -1, 0.85, 4, 4.2)
  softbox(0, 5, 0, 3.8, 2.6, 4)
  softbox(0, -3, 0, 10, 10, 0.22, 0xeae6ff)
  softbox(0.3, 1, 5, 2, 2, 0.52)
  softbox(-1, 1, -4, 4.1, 0.36, 5.2, 0xf4f3ff)
  softbox(-3, 0.5, 2, 0.32, 3.4, 2.2)
  const pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(rig, 0.015, 0.1, 20)
  pmrem.dispose()
  dispose(rig)
  return env
}

function dispose(group) {
  const materials = new Set()
  group.traverse((o) => {
    if (!o.isMesh) return
    o.geometry.dispose()
    materials.add(o.material)
  })
  for (const material of materials) material.dispose()
}

// Multi-scale contact shadows stay aligned with the two axles.
function grounding(root) {
  const N = 128,
    pixels = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4
      const r = ((x + 0.5) / N - 0.5) ** 2 + ((y + 0.5) / N - 0.5) ** 2
      pixels.set([255, 255, 255, Math.round(255 * Math.exp(-23 * r))], k)
    }
  const map = new T.DataTexture(pixels, N, N)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  function patch(x, z, w, d, a) {
    const mat = new T.MeshBasicMaterial({
      color: 0x030207,
      transparent: true,
      map,
      opacity: a,
      depthWrite: false,
      toneMapped: false,
    })
    const plane = new T.Mesh(new T.PlaneGeometry(w, d), mat)
    plane.rotation.x = -Math.PI * 0.5
    plane.position.set(x, 0, z)
    root.add(plane)
  }
  patch(0.08, -0.055, 3.08, 1.35, 0.17)
  patch(0, 0, 2.4, 0.72, 0.28)
  for (const x of [-0.55, 0.55]) {
    patch(x, 0, 0.98, 0.46, 0.39)
    patch(x, 0, 0.48, 0.246, 0.76)
    patch(x, 0, 0.315, 0.155, 1)
  }
  return map
}

export async function makeStudio(host, signal) {
  const { scene: model } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(scooterURL)
  if (signal.aborted) {
    dispose(model)
    return
  }
  finishModel(model)
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene()
  const route = createRoute()
  scene.add(route.road)
  const env = lightRig(renderer)
  scene.environment = env.texture
  scene.environmentIntensity = 0.84
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.94
  const light = new T.DirectionalLight(0xfffaf8, 1.9)
  light.position.set(-4, 6, 3)
  const rim = new T.DirectionalLight(0xe4ddff, 3.4)
  rim.position.set(1, 3, -4)
  const fill = new T.HemisphereLight(0xffffff, 0xdfd5ff, 0.32)
  const edge = new T.DirectionalLight(0xba9aff, 1.85)
  edge.position.set(-5, 2, -3)
  const rider = new T.Group()
  rider.add(model)
  scene.add(light, rim, edge, fill, rider)
  const shadow = grounding(rider)
  const pool = new T.Mesh(
    new T.PlaneGeometry(7.5, 5),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { opacity: { value: 1 } },
      vertexShader: `
    varying vec2 floorUV;
    void main(){
      floorUV=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
   `,
      fragmentShader: `
    varying vec2 floorUV;
    uniform float opacity;
    void main(){
      vec2 uv=floorUV-.5;
      float intensity=exp(-19.*dot(uv,uv));
      vec3 v=fract(floor(gl_FragCoord.xyx)*.1031);
      v+=dot(v,v.yzx+33.33);
      float noise=fract((v.x+v.y)*v.z);
      vec3 floorColor=vec3(.207,.182,.264)+.035*(noise-.5);
      gl_FragColor=vec4(floorColor,opacity*intensity);
    }`,
    }),
  )
  pool.rotation.x = -Math.PI * 0.5
  pool.position.y = -0.018
  pool.renderOrder = -7
  scene.add(pool)
  const camera = new T.PerspectiveCamera(29, 1, 0.1, 20)
  const front = model.getObjectByName('FrontWheel')
  const rear = model.getObjectByName('RearWheel')
  const steering = model.getObjectByName('Steering')
  const pivot = new T.Vector3(-0.413, 0.711, 0)
  const axis = new T.Vector3(0.305, 1, 0).normalize()
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: shadow,
      opacity: 0.51,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  halo.position.set(-0.542, 0.842, 0)
  halo.scale.setScalar(0.36)
  steering.add(halo)
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'stage-canvas'
  host.before(canvas)
  const stage = host.closest('.stage')
  let width, height, frameWidth, spread, heroTop, focalLength
  let previousTheme
  function grade(night) {
    if (previousTheme === night) return
    previousTheme = night
    scene.environmentIntensity = night ? 0.81 : 1.04
    renderer.toneMappingExposure = night ? 0.89 : 0.96
    rim.intensity = night ? 4.3 : 2.8
    edge.intensity = night ? 2.45 : 0.95
    fill.intensity = night ? 0.23 : 0.47
    light.intensity = night ? 1.95 : 1.85
  }
  function resize() {
    width = stage.clientWidth
    height = host.clientHeight
    frameWidth = host.clientWidth
    if (!width || !height) return
    const wrap = host.parentElement.clientWidth
    spread = (wrap * 0.251) / width
    canvas.style.width = width + 'px'
    heroTop = host.parentElement.offsetTop + host.offsetTop
    focalLength = height / (2 * Math.tan(T.MathUtils.degToRad(camera.fov * 0.5)))
    canvas.style.height = height + 'px'
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(Math.max(1.35, window.devicePixelRatio), 2, Math.sqrt(1920000 / (width * height))),
    )
    renderer.setSize(width, height, false)
  }

  const mix = T.MathUtils.lerp
  function render({ meters, shift, ride, trip, scrollOffset, drag, tilt, stacked, night }) {
    if (!height) return
    grade(night)
    if (scrollOffset > height + heroTop) {
      canvas.style.visibility = 'hidden'
      return
    }
    canvas.style.visibility = ''
    const pose = atDistance(meters)
    // Keep one camera and one model from the studio to the last delivery.
    // The projected contact point follows the centreline of the street.
    const blend = T.MathUtils.smoothstep(trip?.progress ?? 0, 0, 1)
    const spin = mix(pose.yaw + drag, trip?.yaw ?? 0, blend)
    const yawCorrection = 0.074 * Math.cos(spin) - 0.04 * Math.sin(2 * spin)
    const driveOffset = (1 - 2 * shift) * (stacked ? 0.017 : spread)
    const pitch = mix(0.184 + ride * 0.104 + tilt, trip?.pitch ?? 0, blend)
    const zoom =
      1 - 0.18 * ride - 0.046 * Math.min(1, Math.abs(drag)) - (stacked ? 0.052 * shift : 0)
    const baseDistance = Math.max(3.24, (3.95 * height) / frameWidth) / zoom
    const scale = mix(focalLength / baseDistance, trip?.size ?? 0, blend)
    const distance = mix(baseDistance, 6.6, blend)
    const targetY = 0.63 + ride * 0.095
    camera.zoom = (scale * distance) / focalLength
    camera.updateProjectionMatrix()
    camera.position.set(
      pose.x,
      targetY + Math.sin(pitch) * distance,
      pose.z + Math.cos(pitch) * distance,
    )
    camera.lookAt(pose.x, targetY, pose.z)
    camera.projectionMatrix.elements[8] =
      (1 - blend) * ((yawCorrection * frameWidth) / width - 2 * driveOffset)
    const ground =
      (targetY * Math.cos(pitch) * scale) / (1 + (targetY * Math.sin(pitch)) / distance)
    const tx = blend * ((trip?.x ?? 0) - width / 2)
    const ty = mix(heroTop - scrollOffset, (trip?.y ?? 0) - ground - height / 2, blend)
    canvas.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)'
    rider.position.set(pose.x, 0, pose.z)
    rider.rotation.y = spin
    model.rotation.x = mix(
      ride * Math.atan(0.32 * pose.curvature),
      (trip?.steer ?? 0) * 0.35,
      blend,
    )
    const steer = mix(
      ride * Math.atan(1.1 * pose.curvature) + (1 - ride) * (meters < 5 ? 0.088 : -0.07),
      trip?.steer ?? 0,
      blend,
    )
    pool.position.set(pose.x, -0.018, pose.z - 0.18)
    pool.material.uniforms.opacity.value =
      (night ? 0.78 : 0.09) * (1 - 0.9 * ride) * (1 - 0.68 * blend)
    steering.quaternion.setFromAxisAngle(axis, steer)
    steering.position.copy(pivot).applyQuaternion(steering.quaternion).negate().add(pivot)
    const further = blend * 2.7 + (trip?.meters ?? 0)
    rear.rotation.z = (meters + further) / 0.251
    front.rotation.z = (pose.frontDistance + further) / 0.251
    halo.material.opacity = Math.max(0, Math.sin(spin + steer)) * (night ? 0.53 : 0.23)
    route.update(meters, night, ride)
    // Once the camera is overhead, shade only the area occupied by the scooter.
    if (blend === 1) {
      const area = Math.ceil(scale * 3.3)
      renderer.setScissor((width - area) * 0.5, (height - area) * 0.5, area, area)
      renderer.setScissorTest(true)
    }
    renderer.render(scene, camera)
    if (blend === 1) renderer.setScissorTest(false)
  }
  signal.addEventListener(
    'abort',
    () => {
      halo.material.dispose()
      dispose(scene)
      shadow.dispose()
      env.dispose()
      renderer.dispose()
      canvas.remove()
    },
    { once: true },
  )
  resize()
  return { render, resize }
}
