import './story.css'

// Coordinates use the unscaled 600 × 600 scene masters. All labels and
// transaction states stay in HTML. The artwork only illustrates those states.
const trail = d => `
  <g data-layer="message-path" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" pathLength="1" class="story-path" stroke="#FAF9F6" stroke-width="9"/>
    <path d="${d}" pathLength="1" class="story-path" stroke="#1A7A4A" stroke-width="4"/>
  </g>`

const stories = {
  send: {
    id: 'T04A', name: 'bank transfer', outcome: 'Receipt · ₦5,000 to Mum',
    art: `
      ${trail('M350 241C438 283 473 200 446 188C414 175 393 232 460 220Q531 208 516 140')}
      <g data-layer="destination" class="story-lift">
        <defs><clipPath id="recipient"><circle cx="506" cy="105" r="68"/></clipPath></defs>
        <circle cx="506" cy="105" r="74" fill="#FAF9F6"/>
        <image width="172" height="172" x="433" y="28" clip-path="url(#recipient)"/>
        <g data-layer="receipt" transform="translate(396 87) rotate(-9)">
          <path d="M0 0H62V85l-10-6-10 6-10-6-10 6-10-6-12 6Z" fill="#FAF9F6"/>
          <path d="M0 0h62v7H0z" fill="#1A7A4A"/>
          <path d="M14 19h35M14 29h26" stroke="#ADBCB2" stroke-width="5"/>
          <circle fill="#1A7A4A" cx="31" cy="54" r="16"/>
          <path d="m22 54 6 6 12-13" fill="none" stroke="white" stroke-width="4"/>
        </g>
      </g>`
  },
  data: {
    id: 'T04B', name: 'data purchase', outcome: 'Data purchased',
    art: `
      <g data-layer="sim" transform="translate(503 158) rotate(14)">
        <path d="M-24-29H9L26-12V29H-24Z" fill="#103F30"/>
        <path d="M-22-33H8L26-15V24H-22Z" fill="#FAF9F6"/>
        <rect x="-13" y="-14" width="29" height="29" rx="5" fill="#E7AE4A"/>
        <path d="M-13-4H16M-13 6H16M-3-14V15M6-14V15" stroke="#6B4119" fill="none" stroke-width="2"/>
      </g>
      <g data-layer="signal" fill="none" stroke="#103F30" stroke-width="10" stroke-linecap="round">
        <path class="story-arc" d="M477 111Q502 95 526 111"/>
        <path class="story-arc" d="M463 92Q502 67 540 92"/>
        <path class="story-arc" d="M449 73Q502 39 554 73"/>
      </g>`
  },
  power: {
    id: 'T04C', name: 'electricity payment', outcome: 'Token issued',
    art: `
      ${trail('M426 381C465 410 501 417 516 398C543 365 490 354 493 392C495 443 407 497 281 457Q185 430 118 455')}
      <defs><radialGradient id="lamp-pool"><stop stop-color="#FFF4BE" stop-opacity=".86"/><stop offset="1" stop-color="#FFC244" stop-opacity="0"/></radialGradient></defs>
      <g data-layer="warm-light" class="story-lift">
        <circle fill="url(#lamp-pool)" cx="60" cy="394" r="178"/>
        <path d="M0 281Q57 280 80 290L137 446Q78 455 0 445Z" fill="#FFDC73" fill-opacity=".6"/>
        <path d="m115 323 28-20m-9 52 40-8m-26 44 35 6" stroke="#FFF9CF" stroke-width="7" stroke-linecap="round"/>
      </g>`
  },
  tv: {
    id: 'T04D', name: 'TV renewal', outcome: 'TV renewed',
    art: `
      ${trail('M193 481Q259 537 299 472Q323 437 388 467')}
      <g data-layer="television" transform="translate(373 423) rotate(-4)">
        <path d="M36 130 27 147M166 130 175 147" stroke="#0F1410" stroke-width="9"/>
        <rect width="203" height="134" rx="9" fill="#0F1410" stroke="#FAF9F6" stroke-width="4"/>
        <g data-layer="match" class="story-light">
          <rect x="10" y="10" width="183" height="110" fill="#1A7A4A"/>
          <path d="M10 10h61v110H10zM132 10h61v110h-61z" fill="#308950"/>
          <path d="M102 10v110M10 34h21v62H10M193 34h-21v62h21" stroke="white" stroke-width="3" fill="none"/>
          <circle cx="102" cy="65" r="26" fill="none" stroke="white" stroke-width="3"/>
          <circle class="story-ball" cx="138" cy="77" r="8" fill="white"/>
        </g>
      </g>`
  },
  crypto: {
    id: 'T04E', name: 'crypto conversion', outcome: 'Wallet credited',
    art: `
      <g data-layer="wallet-back" transform="translate(428 441) rotate(-6)">
        <path d="M0 33Q0 13 20 12L131 3V100H0Z" fill="#56271F" stroke="#FAF9F6" stroke-width="4"/>
      </g>
      <g data-layer="conversion-token" class="story-coin">
        <circle cx="503" cy="465" r="31" fill="#F4B440" stroke="#FFF0C5" stroke-width="5"/>
        <path d="M503 444 519 464 503 485 487 464Z" fill="#AE5125"/><path d="M503 444V485L487 464Z" fill="#FFDE78"/>
      </g>
      <g data-layer="wallet-front" transform="translate(428 441) rotate(-6)">
        <rect y="35" width="148" height="99" rx="13" fill="#B75C3D" stroke="#FAF9F6" stroke-width="4"/>
        <path d="M7 45H139M7 124H139" stroke="#FCA76E" stroke-width="2.5" stroke-dasharray="5 6"/>
        <rect x="104" y="67" width="54" height="35" rx="11" fill="#712C18"/>
        <circle cx="119" cy="84" r="6" fill="#FFE38B"/>
        <path class="story-light" d="m38 80 14 14 24-26" stroke="white" stroke-width="8" fill="none" stroke-linecap="round"/>
      </g>`
  },
  referrals: {
    id: 'R07',
    art: `
      ${trail('M361 327C251 278 208 391 255 402C304 412 302 319 206 359Q124 393 111 472')}
      <g data-layer="friend-phone" transform="translate(48 397) rotate(-10)">
        <rect width="96" height="165" rx="18" fill="#103F30" stroke="#FAF9F6" stroke-width="5"/>
        <rect x="9" y="10" width="78" height="145" rx="11" fill="#EAF3ED"/>
        <path d="M32 10H64V17H32Z" fill="#103F30"/>
        <path class="story-lift" d="M19 54H77V94H35L19 108Z" fill="#1A7A4A"/>
      </g>
      <g data-layer="qualifying-reward" class="story-voucher" transform="translate(104 492) rotate(8)">
        <path d="M0 0H132V26a10 10 0 0 0 0 20V72H0V46a10 10 0 0 0 0-20Z" fill="#FFE4A4" stroke="#FAF9F6" stroke-width="4"/>
        <path d="M97 1V71" stroke="#B75C3D" stroke-width="3" stroke-dasharray="5 6"/>
        <path d="m33 33 14 14 24-26" stroke="#103F30" stroke-width="8" fill="none" stroke-linecap="round"/>
      </g>`
  },
  loans: {
    id: 'C08',
    art: `
      <g data-layer="invoice" transform="matrix(1 .03 -.47 1 467 366)">
        <path d="M0 0H98M0 20H67M0 40H92M0 60H47" stroke="#885439" stroke-width="6" opacity=".7"/>
      </g>
      <g data-layer="review-trail" stroke="#FAF9F6" stroke-linecap="round" stroke-width="6" fill="none">
        <path pathLength="1" d="M479 462Q534 459 541 478T519 530" stroke-dasharray=".001 .09"/>
      </g>
      <g data-layer="review" class="story-review">
        <circle cx="508" cy="530" r="17" fill="#FAF9F6" stroke="#1A7A4A" stroke-width="5"/>
        <path d="m521 543 13 13" stroke="#1A7A4A" stroke-width="8" stroke-linecap="round"/>
      </g>`
  }
}

function attachPlayback(frame, story) {
  const button = document.createElement('button')
  button.className = 'story-play'
  button.type = 'button'
  button.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1A7A4A"/>
      <path class="start" d="M9 7 17 12 9 17Z" fill="#FAF9F6"/>
      <path class="replay" d="M7 11a5 5 0 1 1 1 4M7 7v4h4" stroke="#FAF9F6" stroke-width="2" stroke-linecap="round"/>
    </svg>
    <span>Play</span>`
  const label = button.querySelector('span')
  const result = document.createElement('span')
  result.className = 'story-result'
  result.id = story.id + '-result'
  button.setAttribute('aria-label', 'Play ' + story.name)
  button.setAttribute('aria-controls', result.id)
  const control = document.createElement('div')
  control.className = 'story-control'
  control.append(button, result)
  frame.append(control)
  let observer
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  function play() {
    observer?.disconnect()
    motion.removeEventListener('change', syncPlayback)
    control.hidden = false
    const portrait = frame.querySelector('image')
    if (portrait && !portrait.hasAttribute('href')) portrait.setAttribute('href','/art/BLY_T04C_v01.webp')
    // Completed CSS animations leave getAnimations(). Remount only the
    // decorative layer on replay so focus stays on the original button.
    if (frame.classList.contains('illustrated')) {
      const layer = frame.querySelector('.story-layer')
      layer.replaceWith(layer.cloneNode(true))
    } else {
      frame.classList.add('illustrated')
    }
    label.textContent = 'Replay'
    button.setAttribute('aria-label', 'Replay ' + story.name)
    result.textContent = story.outcome
  }
  button.onclick = () => {
    result.setAttribute('aria-live', 'polite')
    play()
  }

  // Keep the manual control when motion is reduced or visibility can't be tracked.
  if (!('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]
    if (motion.matches && entry.intersectionRatio >= 0.4) play()
  }, {threshold: 0.4})
  function syncPlayback() {
    control.hidden = motion.matches
    if (motion.matches) observer.observe(frame)
    else observer.disconnect()
  }
  motion.addEventListener('change', syncPlayback)
  syncPlayback()
}

export function initStories() {
  for (const [section, story] of Object.entries(stories)) {
    const image = document.querySelector('#' + section + ' .art')
    if (!image || image.closest('.story-frame')) continue
    const frame = document.createElement('div')
    frame.className = 'story-frame'
    image.replaceWith(frame)
    frame.append(image)
    frame.insertAdjacentHTML('beforeend', `
      <svg class="story-layer" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"
        aria-hidden="true" data-asset="${story.id}">${story.art}</svg>`)
    if (story.outcome) attachPlayback(frame, story)
    if (section === 'data') {
      const alert = document.createElement('span')
      alert.className = 'story-low'
      alert.textContent = 'Low data'
      frame.append(alert)
    }
    if (section === 'referrals') {
      const invite = document.querySelector('#referral-demo')
      const syncReferral = () => {
        const stage = invite.dataset.stage
        frame.classList.toggle('illustrated', stage === 'invited' || stage === 'qualified')
        frame.classList.toggle('qualified', stage === 'qualified')
      }
      new MutationObserver(syncReferral).observe(invite, {attributes:true, attributeFilter:['data-stage']})
      syncReferral()
    }
  }
}
