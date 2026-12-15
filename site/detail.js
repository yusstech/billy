import { demo } from './planes.js'

export function mountDetails(scene, direction) {
  const portrait = document.querySelector('.demo-portrait')
  portrait.insertAdjacentHTML('beforeend', `
    <svg viewBox="0 0 615 615" aria-hidden="true" class="phone-screen">
      <defs><clipPath id="phone-screen"><path d="${demo.screen}"/></clipPath></defs>
      <g clip-path="url(#phone-screen)">
        <path fill="#ffedc8" d="${demo.screen}"/>
        <g transform="rotate(7 395 285)">
          <rect x="320" y="104" width="164" height="96" rx="22" fill="#195636"/>
          <g class="task-icon" transform="translate(375 120) scale(2.6)" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"></g>
          <path fill="#eff5df" d="M324 233h119q19 0 19 18v64q0 17-19 17h-99l-22 18v-18q-18 0-18-17v-64q0-18 20-18"/>
          <path class="typing" d="M342 281h1m36 0h1m36 0h1" stroke="#1a7a4a" stroke-width="16" stroke-linecap="round"/>
          <path class="answered" d="M354 282l19 19 44-48" stroke="#1a7a4a" stroke-width="12" fill="none" stroke-linecap="round"/>
        </g>
      </g>
    </svg>`)
  document.querySelector('.wallet-art').insertAdjacentHTML('afterbegin', `
    <svg class="deposit" viewBox="0 0 600 600" aria-hidden="true">
      <defs><clipPath id="pocket"><path d="M0 0H600V384L509 374 303 426 54 390 0 415Z"/></clipPath></defs>
      <g clip-path="url(#pocket)">
        <g class="fund">
          <ellipse cx="426" cy="294" rx="45" ry="45" fill="#b75c3d"/>
          <circle cx="422" cy="288" r="45" fill="#ffc65b"/>
          <circle cx="422" cy="288" r="36" fill="none" stroke="#bf612b" stroke-width="2"/>
          <path d="M422 263v50m-19-20 19 20 19-20" stroke="#703014" stroke-width="6" fill="none"/>
        </g>
      </g>
    </svg>`)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function prepare() {
    if (reduce.matches) return
    // Keep the optional motion engine and background off the initial transfer.
    window.addEventListener('scroll', async () => {
      if (reduce.matches || scene.querySelector('.depth')) return
      try {
        const {enableDepth} = await import('./depth.js')
        await enableDepth(scene,direction,reduce)
      } catch {
        // The original poster is complete even if the enhancement fails.
        scene.dataset.static = 'true'
      }
    },{once:true,passive:true})
  }
  prepare()
  reduce.addEventListener('change',prepare)
}
