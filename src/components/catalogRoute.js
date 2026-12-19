const clamp = (x, low = 0, high = 1) => Math.max(low, Math.min(x, high))
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

// Map scroll offsets to travelled length with continuous speed through both bends.
function travelCurve(times, lengths) {
  const slopes = times.slice(1).map((t, i) => (lengths[i + 1] - lengths[i]) / (t - times[i]))
  const tangents = times.map((_, i) => {
    if (i === 0) return Math.min(slopes[0], 1)
    if (i === slopes.length) return 0
    return 2 / (1 / slopes[i - 1] + 1 / slopes[i])
  })
  return (time) => {
    let i = 0
    while (i < times.length - 2 && time > times[i + 1]) i++
    const dt = times[i + 1] - times[i]
    const t = clamp((time - times[i]) / dt)
    return (
      mix(lengths[i], lengths[i + 1], ease(t)) +
      dt * t * (1 - t) * ((1 - t) * tangents[i] - t * tangents[i + 1])
    )
  }
}

// The SVG and the camera use the same path. Sample Béziers once on resize,
// then index by arc length so no SVG layout is needed during scrolling.
function street(x, y) {
  const points = [{ x, y, s: 0 }]
  let d = 'M' + x + ' ' + y
  let length = 0
  function bend(ax, ay, bx, by, ex, ey) {
    d += ' C' + [ax, ay, bx, by, ex, ey].join(' ')
    const start = points.at(-1)
    const count = Math.ceil(
      (Math.hypot(ax - start.x, ay - start.y) +
        Math.hypot(bx - ax, by - ay) +
        Math.hypot(ex - bx, ey - by)) /
        3,
    )
    for (let i = 1; i <= count; i++) {
      const t = i / count,
        k = 1 - t
      const x = k ** 3 * start.x + 3 * k * k * t * ax + 3 * k * t * t * bx + t ** 3 * ex
      const y = k ** 3 * start.y + 3 * k * k * t * ay + 3 * k * t * t * by + t ** 3 * ey
      const prev = points.at(-1)
      length += Math.hypot(x - prev.x, y - prev.y)
      points.push({ x, y, s: length })
    }
    return length
  }
  function point(s) {
    let lo = 0,
      hi = points.length - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (points[m].s < s) lo = m
      else hi = m
    }
    const a = points[lo],
      b = points[hi]
    const t = clamp((s - a.s) / (b.s - a.s))
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) }
  }
  return { bend, point, path: () => d }
}

export function catalogRoute(catalog, stageHeight, storyEnd) {
  const lane = catalog.querySelector('.delivery-lane')
  const road = lane.querySelector('#street')
  const trace = lane.querySelector('#journey')
  const marker = lane.querySelector('.destination')
  const width = catalog.clientWidth
  const height = catalog.clientHeight
  const left = catalog.getBoundingClientRect().left
  const products = catalog.querySelector('#products')
  const top = products.offsetTop
  const gap =
    products.querySelector('h2').getBoundingClientRect().top - products.getBoundingClientRect().top
  const verge = parseFloat(getComputedStyle(products).paddingLeft)
  const bottom = products.offsetTop + products.offsetHeight
  const margin = height - bottom
  const x = verge * 0.36
  const right = width - x
  const sway = verge * 0.21
  const middle = top + gap * 0.666
  const radius = Math.min(width * 0.24, gap * 0.694)
  const before = middle - radius
  const after = middle + radius
  const corner = bottom + margin * 0.61
  const stopX = Math.min(width * 0.39, x + Math.min(width * 0.25, 252))
  const track = street(right, 0)
  const quarter = before * 0.5
  track.bend(right, quarter * 0.35, right + sway, quarter * 0.65, right, quarter)
  const enter = track.bend(right - sway, quarter * 1.35, right, before * 0.91, right, before)
  track.bend(right, middle + gap * 0.017, width * 0.8, middle - gap * 0.034, width * 0.5, middle)
  const leave = track.bend(width * 0.2, middle + gap * 0.034, x, middle - gap * 0.121, x, after)
  const straight = corner - after
  const elbow = corner - Math.min(straight * 0.42, margin * 0.95)
  const bend = track.bend(
    x,
    after + (elbow - after) * 0.36,
    x - sway,
    elbow - (elbow - after) * 0.48,
    x,
    elbow,
  )
  const length = track.bend(
    x + (sway * (corner - elbow) * 0.8) / (elbow - after),
    corner - margin * 0.08,
    stopX * 0.61,
    corner - margin * 0.105,
    stopX,
    corner,
  )
  trace.setAttribute('d', track.path())
  const finishX = stopX + Math.min(margin * 0.6, width * 0.22)
  track.bend(
    stopX + (finishX - stopX) * 0.36,
    corner + margin * 0.04,
    finishX - 15,
    corner + margin * 0.08,
    finishX,
    corner + margin * 0.08,
  )
  road.setAttribute('d', track.path())
  marker.setAttribute('transform', 'translate(' + finishX + ' ' + (corner + margin * 0.08) + ')')
  const focus = stageHeight * mix(0.57, 0.71, ease(clamp((stageHeight - 1.1 * width) / width)))
  const join = stageHeight - focus
  const max = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight - storyEnd - join,
  )
  const spread = Math.min(stageHeight * 0.32, 340, width * 0.51)
  const begin = clamp(middle - spread, max * 0.16, max * 0.45)
  const parking = clamp(
    elbow - stageHeight * 0.035,
    max * 0.72,
    max - Math.min(max * 0.16, margin * 0.81),
  )
  const end = clamp(
    middle + spread,
    begin + Math.min(stageHeight * 0.47, max * 0.22),
    parking - Math.min((elbow - after) * 0.42, max * 0.12),
  )
  const map = travelCurve([0, begin, end, parking, max], [0, enter, leave, bend, length])
  const side = Math.min(103, verge * 0.64, stageHeight * 0.15)
  const cross = Math.min(gap * 0.372, width * 0.19, stageHeight * 0.16)
  const zoom = (y, h) =>
    mix(
      side,
      mix(
        cross,
        Math.min(margin * 0.395, stageHeight * 0.155),
        ease(clamp((y - elbow) / (corner - elbow))),
      ),
      h,
    )
  // Integrate on the projected ground plane, allowing for camera pitch and zoom.
  const distances = [0]
  for (let i = 0; i < length; i += 3) {
    const a = track.point(i),
      b = track.point(i + 3)
    const dx = b.x - a.x,
      dy = b.y - a.y
    const h = (dx * dx) / (dx * dx + dy * dy)
    const pitch = mix(0.88, 0.39, h)
    const size = zoom(b.y, h)
    distances.push(distances.at(-1) + Math.hypot(dx, dy / Math.sin(pitch)) / size)
  }
  function sample(scroll) {
    const s = map(scroll - join)
    const pos = track.point(s)
    const near = track.point(s - side * 0.28)
    const far = track.point(s + side * 0.28)
    const dir = Math.atan2(far.y - near.y, near.x - far.x)
    const horizontal = Math.abs(Math.cos(dir))
    const pitch = mix(0.88, 0.39, horizontal ** 2)
    const yaw = Math.atan2(Math.sin(dir) / Math.sin(pitch), Math.cos(dir))
    const size = zoom(pos.y, horizontal ** 2)
    const start = track.point(s - side * 0.66)
    const finish = track.point(s + side * 0.66)
    const turn =
      Math.atan2(finish.y - pos.y, pos.x - finish.x) - Math.atan2(pos.y - start.y, start.x - pos.x)
    const steer =
      clamp(Math.sin(turn), -0.45, 0.45) * ease(clamp(s / side)) * ease(clamp((length - s) / side))
    const j = Math.floor(s / 3)
    const meters = mix(distances[j], distances[j + 1] ?? distances[j], s / 3 - j)
    return {
      meters,
      x: left + pos.x,
      y: pos.y,
      yaw,
      pitch,
      size,
      steer,
      length: s,
      progress: clamp(scroll / join),
    }
  }
  trace.setAttribute('stroke-dasharray', length + ' ' + length)
  function progress(s) {
    trace.setAttribute('stroke-dashoffset', length - s)
  }
  progress(0)
  return { sample, progress, join }
}
