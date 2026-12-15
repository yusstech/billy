import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { heroes } from './planes.js'

gsap.registerPlugin(ScrollTrigger)

// Start from a complete static poster. Replace it with registered planes only
// after the background is decoded. Keep the accessible picture in the layout.
export async function enableDepth(scene, direction, preference) {
  const poster = scene.querySelector('picture img')
  const plate = new Image()
  plate.src = '/art/BLY_H01_' + direction + '_background_v01.webp'
  await Promise.all([plate.decode(), poster.decode()])
  if (preference.matches) return

  const {silhouette} = heroes[direction]
  const canvas = document.createElementNS('http://www.w3.org/2000/svg','svg')
  canvas.setAttribute('viewBox','0 0 1254 1254')
  canvas.setAttribute('preserveAspectRatio','xMinYMin slice')
  canvas.setAttribute('aria-hidden','true')
  canvas.classList.add('depth')
  canvas.innerHTML = `
    <defs><clipPath id="ada-matte"><path d="${silhouette}"/></clipPath></defs>
    <image class="street" width="1254" height="1254" href="${plate.src}"/>
    <image class="walker" width="1254" height="1254" clip-path="url(#ada-matte)"/>`
  const walker = canvas.querySelector('.walker')
  const sync = () => walker.setAttribute('href',poster.currentSrc)
  sync()
  poster.addEventListener('load',sync)
  scene.prepend(canvas)
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end:'bottom top', scrub: true }
  })
  timeline.to(canvas.querySelector('.street'), {y:48, ease:'none'}, 0)
    .to(walker, {scale:1.045, svgOrigin:direction==='A'?'390 480':'402 370', ease:'none'}, 0)
  function dispose() {
    timeline.scrollTrigger.kill()
    timeline.kill()
    poster.removeEventListener('load',sync)
    canvas.remove()
  }
  preference.addEventListener('change',dispose,{once:true})
}
