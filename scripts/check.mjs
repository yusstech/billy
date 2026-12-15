import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { preview } from 'vite'
import { chromium } from 'playwright'

const server = await preview({
  root: 'site', build: { outDir: '../dist' },
  preview: { host: '127.0.0.1', port: 0 }
})
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel: 'chrome'})
const errors = []
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  // Intercept outbound navigation so this test never contacts WhatsApp.
  const whatsapp = 'https://wa.me/2349049606060?text=Hi%20Billy'
  await context.route('https://wa.me/**', route => route.fulfill({status:200,contentType:'text/html',body:'<title>Link check</title>'}))
  const page = await context.newPage()
  page.setDefaultTimeout(4000)
  // Routing disables the HTTP cache for independent cold-load measurements.
  await page.route("**/*", route => route.continue())
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', event => { if (event.type() === 'error') errors.push(event.text()) })
  page.on('response', response => { if (response.status() >= 400) errors.push([response.status(),response.url()]) })
  const get = selector => page.locator(selector)
  for (const style of ['a','b']) {
    for (const [width,height] of [[1440,900],[1280,720],[1024,768],[768,1024],[720,450],[390,844],[320,640]]) {
      await page.setViewportSize({width,height})
      await page.goto(url + '?style=' + style)
      await page.evaluate(async () => {
        await document.fonts.ready
        await document.querySelector('picture img').decode()
      })
      const stats = await page.evaluate(() => {
        const img = document.querySelector('picture img')
        const sizes = performance.getEntriesByType('resource')
        const line = document.querySelector('.line')
        return {
          src: img.currentSrc,
          bytes: sizes.find(item => item.name === img.currentSrc)?.encodedBodySize,
          total: [...sizes, ...performance.getEntriesByType('navigation')].reduce((n,item) => n+item.encodedBodySize,0),
          overflow: document.documentElement.scrollWidth - innerWidth,
          motion: getComputedStyle(document.querySelector('.trail')).animationName,
          gap: line.getBoundingClientRect().left - document.querySelector('h1').getBoundingClientRect().right
        }
      })
      assert.equal(stats.overflow,0,'Horizontal overflow at ' + width)
      assert.equal(stats.motion,'none')
      assert(stats.src.includes(style.toUpperCase() + (width <= 760 ? '_mobile_' : '_desktop_')))
      assert(stats.bytes > 0 && stats.bytes <= (width <= 760 ? 100000 : 180000))
      assert(stats.total < 500000)
      if (width > 760) assert(stats.gap > 0,'Illustration overlaps heading at ' + width)
      console.log(style,width,stats.total,'bytes')
    }
  }
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:900})
    await page.goto(url)
    const links = await get('header .small, .rail a, a.chat, #wallet .action, #services .action').all()
    assert.equal(links.length,17)
    for (const link of links) {
      assert.equal(await link.getAttribute('href'),whatsapp)
      const [tab] = await Promise.all([page.waitForEvent('popup'),link.click()])
      await tab.waitForLoadState()
      assert.equal(tab.url(),whatsapp)
      assert.equal(new URL(tab.url()).searchParams.get('text'),'Hi Billy')
      await tab.close()
    }
    await get('.hero .play').click()
    assert.equal(new URL(page.url()).hash, '#demo')
    if (width === 390) {
      await get('#menu').click()
      await page.keyboard.press('Tab')
      assert(await get('#services-button').evaluate(el => el === document.activeElement))
    }
    await get('#services-button').click()
    await get('#options a').last().click()
    await page.waitForURL(url + 'wallet/')
    assert(!await get('#options').isVisible())
    assert.equal(await get('#wallet .chat').getAttribute('href'),whatsapp)
    await page.goto(url + '?task=wallet#demo')
    assert.equal(await get('[aria-selected=true]').textContent(), 'Balance')
    const tabs = get('[role=tab]')
    assert.equal(await tabs.count(),6)
    for (let i = 0; i < 6; i++) {
      await tabs.nth(i).click()
      assert.equal(await tabs.nth(i).getAttribute('aria-selected'), 'true')
      await get('#advance').click()
      assert(await get('[role=status]').textContent())
      await get('#advance').click()
      assert.equal(await get('[role=status]').textContent(), '')
    }
    await tabs.last().focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await tabs.first().getAttribute('aria-selected'), 'true')
    await page.keyboard.press('ArrowLeft')
    assert.equal(await tabs.last().getAttribute('aria-selected'), 'true')
    await get('summary').first().click()
    assert(await get('details').first().locator('p').isVisible())
    assert.equal(await get('input,textarea').count(),0)
    const jumpTargets = await get('a[href^="#"]').evaluateAll(links =>
      links.filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.hash))
    assert.deepEqual(jumpTargets, [])
    assert.equal(await get('#services article').count(),5)
    assert.equal(await get('#how li img').count(),4)
    assert.equal(await get('#slip-title').textContent(), 'Review transfer')
    await get('#authorise').click()
    assert.equal(await get('#slip-title').textContent(), 'Receipt · Successful')
    await get('#authorise').click()
    assert.equal(await get('#slip-title').textContent(), 'Review transfer')
    for (const state of ['Failed','Pending']) {
      await get('#outcome').selectOption({label: state})
      await get('#authorise').click()
      assert.equal(await get('#slip-title').textContent(),'Transfer · '+state)
      assert(await get('#outcome').isDisabled())
      await get('#authorise').click()
    }
    const scenes = get('.story-play')
    assert.equal(await scenes.count(),5)
    for (const play of await scenes.all()) {
      await play.focus()
      assert.match(await play.getAttribute('aria-label'),/^Play /)
      await page.keyboard.press('Enter')
      const target = await play.getAttribute('aria-controls')
      assert(await get('#' + target).textContent())
      await page.keyboard.press('Space')
      assert.match(await play.getAttribute('aria-label'),/^Replay/)
    }
    await get('#referral-demo').click()
    assert(!await get('.story-voucher').isVisible())
    assert.equal(await get('#invite-state').textContent(),'Friend invited. No reward yet.')
    await get('#referral-demo').click()
    assert.equal(await get('#invite-state').textContent(),'Referral qualified. Reward earned.')
    assert(await get('.story-voucher').isVisible())
    await get('#referral-demo').click()
    assert.equal(await get('#invite-state').textContent(),'')
    await get('#trust a').click()
    await get('#status-help[open]').waitFor()
    assert.equal(await get('footer nav a').count(),10)
    assert.equal(await get('#referrals a.action').getAttribute('href'),'/referrals/#terms')
    await page.evaluate(() => Promise.all([...document.images].map(img => {
      img.loading = 'eager'
      return img.decode()
    })))
    assert.equal(await get('main img').count(),18)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    assert.equal(await get('.depth').count(),0)
    const copy = await page.evaluate(() => [
      document.body.textContent,
      ...Array.from(document.querySelectorAll('[aria-label]'), el => el.getAttribute('aria-label'))
    ].join(' '))
    assert.doesNotMatch(copy, /\b(?:samples?|simulations?)\b/i)
    const scan = await new AxeBuilder({page}).analyze()
    assert.deepEqual(scan.violations.map(v => [v.id, v.nodes.map(n=>n.target)]),[])

  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:844})
    await page.goto(url)
    assert.equal(await get('#services .illustrated').count(),0)
    assert.equal(await get('.story-play:visible').count(),0)
    const frames = get('#services .story-frame')
    for (let i = 0; i < 5; i++) {
      const frame = frames.nth(i)
      await frame.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}))
      await frame.locator('.story-result:not(:empty)').waitFor()
      assert.equal(await get('#services .illustrated').count(),i+1)
      assert.match(await frame.locator('button').getAttribute('aria-label'),/^Replay/)
    }
    assert.equal(await get('#T04A-result').textContent(),'Receipt · ₦5,000 to Mum')
    assert.equal(await get('#referrals .illustrated').count(),0)
    assert.equal(await get('#slip-title').textContent(), 'Review transfer')
    const firstLayer = await frames.first().locator('.story-layer').elementHandle()
    await frames.first().evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}))
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert(await firstLayer.evaluate(el => el.isConnected), 'Re-entry should keep the result')
    await frames.first().locator('button').press('Enter')
    assert(!await firstLayer.evaluate(el => el.isConnected), 'Replay should restart the illustration')
  }
  await page.goto(url, {waitUntil:'networkidle'})
  await page.emulateMedia({reducedMotion:'reduce'})
  await get('#send .story-play').waitFor()
  await get('#send .story-frame').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
  assert.equal(await get('#send .story-result').textContent(),'')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await get('#send .story-result:not(:empty)').waitFor()
  for (const style of ['a','b']) {
    await page.goto(url+'?style='+style)
    await page.evaluate(()=>window.scrollTo({top:170,behavior:'instant'}))
    await get('.depth .walker').waitFor({state:'attached'})
    await page.waitForFunction(()=>document.querySelector('.street').hasAttribute('transform'))
    await page.emulateMedia({reducedMotion:'reduce'})
    await get('.depth').waitFor({state:'detached'})
    await page.emulateMedia({reducedMotion:'no-preference'})
  }
  // Only the local design kit includes the comparison page and cast sheets.
  if (existsSync('dist/review.html')) {
    await page.goto(url+'review.html')
    for(const sheet of await get('button.sheet').all()){
      await sheet.click()
      await get('.study img').evaluate(img=>img.decode())
      await page.keyboard.press('Escape')
    }
    for (const width of [390,768,1440]) {
      await page.getByRole('button',{name:String(width)}).click()
      for (const frame of page.frames().slice(1)) {
        assert.equal(await frame.evaluate(() => window.innerWidth),width)
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('PASS — art, dimensions, budgets, reduced motion, navigation, demo and preview')
} finally {
  await browser.close()
  server.httpServer.close()
}
