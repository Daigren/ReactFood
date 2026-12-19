import * as T from 'three'

const step = 0.02,
  origin = 5,
  length = 29,
  points = []
const blend = (s, a, b) => T.MathUtils.smoothstep(s, a, b)
// Arc length in metres. The long bend is eased into the two straights.
function heading(s) {
  return (
    0.712 -
    0.631 * blend(s, 0.02, 2.5) +
    2.927 * blend(s, 4.35, 12.2) -
    0.69 * blend(s, 14.2, 17.4) +
    0.79 * blend(s, 17.41, 19.65)
  )
}

const center = new T.Vector3()
let frontDistance = 0
for (let i = 0; i <= length / step; i++) {
  const distance = i * step - origin
  const angle = heading(distance)
  points.push({ x: center.x, z: center.z, angle, frontDistance })
  // The steering wheel follows the longer arc in a turn.
  frontDistance += Math.hypot(step, 1.1 * (heading(distance + step) - angle))
  center.x -= step * Math.cos(angle)
  center.z += step * Math.sin(angle)
}

export function atDistance(meters) {
  const t = (meters + origin) / step
  const i = Math.floor(t)
  const a = points[i],
    b = points[i + 1]
  return {
    x: T.MathUtils.lerp(a.x, b.x, t - i),
    z: T.MathUtils.lerp(a.z, b.z, t - i),
    yaw: heading(meters),
    frontDistance: T.MathUtils.lerp(a.frontDistance, b.frontDistance, t - i),
    curvature: (heading(meters + 0.04) - heading(meters - 0.04)) / 0.08,
  }
}

export function createRoute() {
  const verts = [],
    uv = [],
    indices = []
  for (let i = 0; i < points.length; i++) {
    const { x, z, angle } = points[i]
    for (const offset of [-1.4, 1.4]) {
      verts.push(x + Math.sin(angle) * offset, -0.006, z + Math.cos(angle) * offset)
      uv.push(i * step - origin, offset)
    }
    if (i === 0) continue
    const n = i * 2
    indices.push(n - 2, n, n - 1, n - 1, n, n + 1)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  const uniforms = { travel: { value: 0 }, night: { value: 0 }, ride: { value: 0 } }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms,
    vertexShader: `
    varying vec2 lane;
    void main(){
      lane=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
    }
   `,
    fragmentShader: `
    varying vec2 lane;
    uniform float travel,night,ride;
    float hash(vec2 p){
      vec3 q=fract(vec3(p.xyx)*.1031);
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float strip(float v,float thickness){
      float a=max(fwidth(v),.0008);
      return 1.-smoothstep(thickness-a,thickness+a,abs(v));
    }
    void main(){
      float dist=abs(lane.x-travel);
      float side=abs(lane.y);
      float mask=1.-smoothstep(1.05,1.4,side);
      float grain=hash(floor(lane*420.));
      float gravel=hash(floor(lane*105.));
      float strobe=1.-smoothstep(.15,.16,abs(fract(lane.x/1.26)-.5));
      float dash=strip(side-.71,.014)*strobe;
      float border=strip(side-.91,.006);
      float glow=exp(-19.*abs(side-.91));
      float segment=1.-smoothstep(.036,.04,abs(fract(lane.x*.5)-.5));
      float beacon=strip(side-.91,.013)*segment;
      vec3 violet=vec3(.50,.227,.93);
      vec3 accent=mix(violet,vec3(.776,1.,.204),night);
      vec3 asphalt=mix(vec3(.77,.755,.835),vec3(.085,.079,.105),night);
      asphalt+=.037*(grain+gravel-1.);
      asphalt+=vec3(.068,.053,.092)*(1.-smoothstep(.0,1.2,side));
      asphalt+=violet*(.052+.185*glow)*night;
      asphalt=mix(asphalt,mix(vec3(1.),vec3(.86,.82,1.),night),dash*.86);
      asphalt=mix(asphalt,violet,border*.95);
      asphalt+=accent*segment*glow*.15;
      asphalt=mix(asphalt,accent,beacon);
      float fade=1.-smoothstep(1.25,5.25,dist);
      gl_FragColor=vec4(asphalt,mask*fade*ride);
    }
   `,
  })
  const road = new T.Mesh(geometry, material)
  road.renderOrder = -5
  function update(s, night, ride) {
    road.visible = ride > 0.002
    uniforms.travel.value = s
    uniforms.night.value = night ? 1 : 0
    uniforms.ride.value = ride
  }
  return { road, update }
}
