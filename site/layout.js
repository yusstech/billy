import { tasks } from './tasks.js'
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>'
const whatsapp = 'href="https://wa.me/2349049606060?text=Hi%20Billy" target="_blank" rel="noopener noreferrer"'
const chat = label => `<a class="button chat" ${whatsapp}><svg aria-hidden="true"><use href="#whatsapp"/></svg>${label}</a>`
const serviceLinks = inChat => tasks.map(({href, label, icon}) =>
  `<a ${inChat ? whatsapp : `href="${href}"`}><svg aria-hidden="true" viewBox="0 0 24 24">${icon}</svg>${label}</a>`
).join('\n          ')

export function render(html, route) {
  html = html.replaceAll(' data-whatsapp>', ' ' + whatsapp + '>')
    .replace(/<!--chat(?::([^<>]+?))?-->/g, (_, label) => chat(label || 'Chat with Billy'))
  const header = `  <svg class="defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="whatsapp" viewBox="0 0 24 24">
      <path fill-rule="evenodd" fill="currentColor" d="M12 1A11 11 0 0 0 2.5 17.5L1 23l5.7-1.46A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-5.01 16.49l-3.16.81.84-3.08A9 9 0 0 1 12 3Z"/>
      <path fill="currentColor" d="M8.4 6.9c.35 0 .5.05.69.49l1.04 2.38c.14.36.02.62-.23.93l-.77.91c-.15.2-.13.4.02.65.89 1.43 1.94 2.37 3.57 3.06.3.14.48.12.68-.11l1.12-1.32c.22-.27.43-.32.73-.19l2.35 1.11c.37.18.47.31.43.65-.13 1.81-1.38 2.62-2.89 2.62-3.2 0-9.2-4.57-9.2-8.43 0-1.38 1.04-2.75 1.81-2.75z"/>
    </symbol>
    <symbol id="arrow" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none" d="M5 19 19 5M6 5h13v13"/></symbol>
  </svg>
  <a class="skip" href="#main">Skip to content</a>
  <header class="wrap">
    <a class="brand" href="/" aria-label="Billy home">billy.</a>
    <button id="menu" aria-expanded="false" aria-controls="navigation" aria-label="Menu"><span></span><span></span></button>
    <nav id="navigation" aria-label="Main">
      <div class="services">
        <button id="services-button" aria-controls="options" aria-expanded="false">Services
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div id="options" hidden>
          <a href="/services/">All services ${arrow}</a>
          ${serviceLinks(false)}
        </div>
      </div>
      <a href="/how-it-works/">How it works</a>
      <a href="/help/">Help &amp; FAQs</a>
    </nav>
    <a class="button small" ${whatsapp}>Get started <svg aria-hidden="true"><use href="#arrow"/></svg></a>
  </header>
`
  const footer = `  <footer class="wrap">
    <a class="brand" href="/" aria-label="Billy home">billy.</a>
    <nav aria-label="Explore Billy">
      <a href="/services/">Services</a><a href="/wallet/">Wallet</a>
      <a href="/how-it-works/">How it works</a><a href="/referrals/">Referrals</a>
      <a href="/loans/">Loans</a>
    </nav>
    <nav aria-label="Information">
      <a href="/about/">About</a><a href="/trust/">Trust</a>
      <a href="/help/">Help &amp; FAQs</a>
      <a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>
    </nav>
  </footer>
`
  const markCurrent = fragment => fragment.replaceAll(`href="${route}"`, `href="${route}" aria-current="page"`)
  if (route === '/') return html.replace('<!--header-->', header)
    .replace('<!--rail-->', serviceLinks(true)).replace('<!--footer-->', footer)
  const [metadata, content] = html.split('<main id="main">')
  return `<!doctype html>
<html lang="en-NG">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#faf9f6">
  <meta name="robots" content="noindex">
  ${metadata.trim()}
  <style>@media (prefers-reduced-motion:no-preference) { @view-transition { navigation:auto } }</style>
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/chapters.css">
  <link rel="stylesheet" href="/pages.css">
  <link rel="stylesheet" href="/motion.css">
  <script type="module" src="/pages.js"></script>
</head>
<body id="top">
${markCurrent(header)}
<main id="main">${content.replaceAll('<!--arrow-->',arrow)}
${markCurrent(footer)}
</body>
</html>`
}
