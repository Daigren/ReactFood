import { useEffect, useRef } from 'react'
import { catalogRoute } from './catalogRoute'
import { makeStudio } from './studio'

const clamp = (x) => Math.min(1, Math.max(0, x))
function smooth(x) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

export default function Scooter({ story }) {
  const ref = useRef(null)
  useEffect(() => {
    const host = ref.current
    const section = story.current
    const stage = section.querySelector('.stage')
    const header = section.closest('#home').querySelector('header')
    const catalog = section.parentElement.querySelector('#catalog')
    const controls = section.querySelector('.stage-bottom')
    const compact = window.matchMedia('(max-width:740px), (max-aspect-ratio:4/5)')
    const panels = Array.from(section.querySelectorAll('.chapter'))
    const tabs = Array.from(section.querySelectorAll('.step'))
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const controller = new AbortController()
    const options = { signal: controller.signal, passive: true }
    let studio,
      frame = 0,
      last = 0,
      previous = -1,
      lastLayout
    let route,
      stageHeight,
      storyStart,
      storyRange,
      velocity = 0
    let lastProgress = -1
    let drag = null,
      angle = 0,
      rotation = 0,
      tilt = 0,
      tiltTarget = 0,
      position = 0,
      target = 0
    function schedule() {
      if (!frame) {
        frame = requestAnimationFrame(draw)
      }
    }
    function draw(now) {
      frame = 0

      const dt = last ? Math.min((now - last) / 1000, 0.065) : 1 / 60
      last = now
      // Exact critically damped response, independent of display refresh rate.
      // Bound the lag for large trackpad flicks and direct section navigation.
      const k = media.matches ? 1 : 1 - Math.exp(-dt * 21)
      const lag = Math.min(stageHeight * 0.17, 154)
      const delta = Math.max(-lag, Math.min(lag, position - target))
      const rate = 26
      const decay = Math.exp(-rate * dt)
      const impulse = (velocity + rate * delta) * dt
      const next = (delta + impulse) * decay
      if (media.matches || delta * next <= 0 || Math.abs(next) < 0.025) {
        position = target
        velocity = 0
      } else {
        position = target + next
        velocity = (velocity - rate * impulse) * decay
      }
      rotation += (angle - rotation) * k
      tilt += (tiltTarget - tilt) * k
      const p = clamp(position / storyRange) * 2
      const step = Math.round(p)
      if (previous !== step) {
        panels.forEach((item, i) => {
          item.inert = i !== step
        })
        tabs.forEach((item, i) => item.setAttribute('aria-current', i === step ? 'step' : 'false'))
        previous = step
      }
      const motion = media.matches || stage.classList.contains('no-webgl') ? step : p
      // Smooth starts and stops at three places along one continuous route.
      const first = smooth(motion)
      const second = smooth(motion - 1)

      const meters = 9.75 * first + 7.65 * second
      const shift = smooth(meters / 8.35) - smooth((meters - 9.75) / 7.65)
      const ride = smooth((Math.abs(Math.sin(motion * Math.PI)) - 0.21) / 0.65)
      const advance = position - storyRange
      const trip = route && advance > 0 ? route.sample(advance) : null
      const progress = trip?.progress ?? 0
      if (trip) {
        // Stay aligned with the painted line across the page. Along the sides
        // let the camera absorb individual wheel ticks and trackpad impulses.
        const follow = 1 - Math.abs(Math.sin(trip.yaw)) ** 4
        const cameraScroll = position + (target - position) * follow
        trip.y += stageHeight - (cameraScroll - storyRange) - route.join * (1 - progress)
        route.progress(trip.length)
      } else if (lastProgress > 0) route?.progress(0)
      if (progress !== lastProgress) {
        lastProgress = progress
        const tuck = smooth((progress - 0.06) / 0.52)
        controls.style.setProperty('--tuck', tuck)
        host.style.pointerEvents = progress > 0.07 ? 'none' : ''
      }
      const stacked = compact.matches && window.innerHeight > 550
      // Pointer input only changes the camera. Skip DOM writes while the page is stationary.
      const layoutKey = [motion, stacked].join(':')
      if (layoutKey !== lastLayout) {
        lastLayout = layoutKey
        stage.style.setProperty('--shift', shift)
        stage.style.setProperty('--ride', ride)
        host.style.transform = stacked ? 'none' : 'translateX(' + -81 * shift + '%)'
        panels.forEach((panel, index) => {
          const delta = motion - index
          const amount = stacked
            ? 1 - smooth((Math.abs(delta) - 0.3) / 0.19)
            : 1 - smooth((Math.abs(delta) - 0.09) / 0.135)
          panel.style.opacity = amount
          panel.style.visibility = amount < 0.01 ? 'hidden' : 'visible'
          panel.style.transform =
            Math.abs(delta) < 0.002 ? 'none' : 'translate3d(0,' + -delta * 72 + 'px,0)'
        })
      }
      studio?.render({
        meters,
        shift,
        ride,
        trip,
        // With reduced motion the scene scrolls away with the introductory text.
        scrollOffset: route ? 0 : Math.max(0, advance),
        drag: rotation,
        tilt,
        stacked,
        night: document.documentElement.dataset.theme === 'dark',
      })
      if (
        Math.abs(position - target) + Math.abs(angle - rotation) + Math.abs(tiltTarget - tilt) >
        0.00025
      )
        schedule()
      else last = 0
    }
    function measure() {
      const rect = section.getBoundingClientRect()
      storyStart = rect.top + window.scrollY
      stageHeight = stage.offsetHeight
      storyRange = Math.max(1, rect.height - stageHeight)
      route =
        !media.matches && !stage.classList.contains('no-webgl')
          ? catalogRoute(catalog, stageHeight, storyStart + storyRange)
          : null
      studio?.resize()
      scroll()
      position = target
      velocity = 0
      lastProgress = -1
    }
    function scroll() {
      target = Math.max(0, window.scrollY - storyStart)
      header.classList.toggle('solid', target > storyRange + 2)
      if (!drag) {
        angle = 0
        tiltTarget = 0
      }
      schedule()
    }
    function pointerDown(event) {
      if (!event.isPrimary || event.button !== 0) return
      drag = { x: event.clientX, from: rotation }
      host.setPointerCapture(event.pointerId)
    }
    function pointerMove(event) {
      if (!event.isPrimary) return
      if (drag) {
        angle = drag.from + ((event.clientX - drag.x) * 6) / host.offsetWidth
      } else if (!media.matches && event.pointerType === 'mouse') {
        const rect = host.getBoundingClientRect()
        angle = ((event.clientX - rect.left) / rect.width - 0.5) * 0.28
        tiltTarget = ((event.clientY - rect.top) / rect.height - 0.5) * 0.085
      }
      schedule()
    }
    function release() {
      drag = null
      const turns = Math.round(angle / (Math.PI * 2)) * Math.PI * 2
      angle -= turns
      rotation -= turns
      tiltTarget = 0
      schedule()
    }
    function reset(event) {
      if (event.pointerType === 'mouse' && !drag) {
        angle = 0
        tiltTarget = 0
        schedule()
      }
    }
    const themes = new MutationObserver(schedule)
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const observer = new ResizeObserver(measure)
    observer.observe(catalog)
    observer.observe(stage)
    observer.observe(section.closest('#home').querySelector('footer'))
    observer.observe(host)
    observer.observe(section)
    window.addEventListener('scroll', scroll, options)
    media.addEventListener('change', measure, options)
    host.addEventListener('pointerdown', pointerDown, options)
    host.addEventListener('pointermove', pointerMove, options)
    host.addEventListener('lostpointercapture', release, options)
    host.addEventListener('pointerleave', reset, options)
    measure()
    stage.addEventListener('webglcontextrestored', schedule, { capture: true, ...options })
    makeStudio(host, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        studio = result
        host.dataset.ready = 'true'
        schedule()
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        console.warn('3D:', error)
        stage.classList.add('no-webgl')
        measure()
      })
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
      themes.disconnect()
      observer.disconnect()
    }
  }, [story])
  return (
    <div
      ref={ref}
      className="scooter"
      role="img"
      aria-label="Электроскутер ReactFood. Проведите в сторону, чтобы повернуть."
    />
  )
}
