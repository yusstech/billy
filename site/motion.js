const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const all = selector => [...document.querySelectorAll(selector)]
const clamp = value => Math.max(0, Math.min(1, value))

// A short flight between adjacent scenes. The path and the plane share
// one SVG coordinate system, including on narrow screens.
function addFlight(article, index) {
  const track = document.createElement('div')
  track.className = 'flight'
  track.setAttribute('aria-hidden','true')
  track.innerHTML = `<svg viewBox="0 0 500 100" fill="none">
    <defs><mask id="route-${index}"><path stroke="white" stroke-width="8" pathLength="1" stroke-dasharray="1"
      d="M26 31 C105 4 185 82 247 52 C319 17 236 -5 238 39 C240 93 378 96 466 53"/></mask></defs>
    <path stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 8"
      mask="url(#route-${index})"/>
    <g stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-21 -16 25 0 -21 16 -12 0Z" fill="#eaf3ed"/>
      <path d="M-12 0H25L-10 6 -15 14Z" fill="currentColor"/>
    </g>
  </svg>`
  article.prepend(track)
  const path = track.querySelector('mask path')
  track.querySelector('svg > path').setAttribute('d',path.getAttribute('d'))
  const plane = track.querySelector('g')
  const length = path.getTotalLength()
  let last
  return {track, draw(progress) {
    if (progress === last) return
    last = progress
    const distance = progress * length
    const point = path.getPointAtLength(distance)
    const before = path.getPointAtLength(Math.max(0,distance-2))
    const after = path.getPointAtLength(Math.min(length,distance+2))
    const angle = Math.atan2(after.y-before.y, after.x-before.x) * 180 / Math.PI
    plane.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${angle})`)
    path.setAttribute('stroke-dashoffset',1-progress)
  }}
}

function followScroll() {
  const flights = all('#services article + article').map(addFlight)
  const planes = all('.hero, .demo, .wallet-art, .review-art, #services article, .panorama, .lead')
  const scenes = new Set([...planes, ...flights.map(f => f.track)])
  if (!scenes.size) return
  const visible = new Set()
  let frame = 0
  function paint() {
    frame = 0
    const height = window.innerHeight
    // Read geometry together before touching any transforms.
    const boxes = new Map()
    for (const el of visible) boxes.set(el, el.getBoundingClientRect())
    for (const el of planes) {
      const box = boxes.get(el)
      if (!box) continue
      const progress = clamp((height - box.top) / (height + box.height))
      el.style.setProperty('--travel', (progress * 2 - 1).toFixed(4))
    }
    for (const flight of flights) {
      const box = boxes.get(flight.track)
      if (box) flight.draw(clamp((.88 - (box.top + box.height/2)/height) / .63))
    }
  }
  function requestPaint() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  const observer = new IntersectionObserver(entries => {
    for (const {isIntersecting,target} of entries) {
      if (isIntersecting) visible.add(target)
      else visible.delete(target)
    }
    requestPaint()
  }, {rootMargin:'120px'})
  scenes.forEach(el => observer.observe(el))
  window.addEventListener('scroll',requestPaint,{passive:true})
  window.addEventListener('resize',requestPaint)
  return () => {
    observer.disconnect()
    window.removeEventListener('scroll',requestPaint)
    window.removeEventListener('resize',requestPaint)
    cancelAnimationFrame(frame)
    flights.forEach(f => f.track.remove())
    planes.forEach(el => el.style.removeProperty('--travel'))
  }
}

export function initMotion() {
  if (!('IntersectionObserver' in window)) return
  // Only trigger a one-time entrance once the content reaches the viewport.
  // Nothing is hidden while the observer waits or if JS is unavailable.
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      target.classList.add('enter')
      reveal.unobserve(target)
    }
  }, {rootMargin:'0px 0px -5% 0px'})
  all('.split, #how li, .finale, .rail, .demo, .steps li, .service-link, .lead, #how-heading, #services-heading, #faq-heading, .block > h2, #answers section, .reading h2, .panorama')
    .forEach(el => reveal.observe(el))

  let stop
  function sync() {
    stop?.()
    stop = motion.matches ? followScroll() : undefined
  }
  sync()
  motion.addEventListener('change',sync)
}
