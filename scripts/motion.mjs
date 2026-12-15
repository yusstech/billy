import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({root:'site',build:{outDir:'../dist'},preview:{host:'127.0.0.1',port:0}})
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel:'chrome'})
try {
  const page = await browser.newPage({reducedMotion:'no-preference'})
  const errors = []
  page.setDefaultTimeout(5000)
  page.on('pageerror', err => errors.push(err.message))
  page.on('console', msg => {if (msg.type() === 'error') errors.push(msg.text())})
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', event => {
      if (!event.viewTransition) return
      event.viewTransition.ready.then(() => {
        window.transitions = document.getAnimations().map(a => a.effect.pseudoElement)
      })
    })
  })
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:860})
    await page.goto(base)
    const flight = page.locator('.flight').first()
    assert.equal(await page.locator('.flight').count(),4)
    await page.evaluate(()=>document.fonts.ready)
    const move = async fraction => {
      await flight.evaluate((el,ratio) => {
        const box = el.getBoundingClientRect()
        scrollBy({top:box.top+box.height/2-innerHeight*ratio,behavior:'instant'})
      },fraction)
      await page.waitForFunction(ratio=>{
        const offset=document.querySelector('.flight mask path').getAttribute('stroke-dashoffset')
        return offset !== null && Math.abs(Number(offset) - (1 - (.88-ratio)/.63)) < .008
      },fraction)
      return flight.locator('g').getAttribute('transform')
    }
    const start = await move(.77)
    const middle = await move(.53)
    assert.notEqual(middle,start)
    assert.notEqual(await move(.30), middle)
    assert.equal(await move(.77),start)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    await page.emulateMedia({reducedMotion:'reduce'})
    await flight.waitFor({state:'detached'})
    assert.equal(await page.locator('#send').evaluate(el=>el.style.getPropertyValue('--travel')),'')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await flight.waitFor({state:'attached'})
    assert.equal(await page.locator('.flight').count(),4)
    console.log('PASS',width,'scroll, rewind, motion preference changes')
  }

  await page.goto(base+'services/')
  const link = page.locator('.service-link').first()
  const name = await link.locator('img').evaluate(img=>getComputedStyle(img).viewTransitionName)
  await link.click()
  await page.waitForURL(base+'services/send-money/')
  if (await page.evaluate(()=> 'onpagereveal' in window && 'CSSViewTransitionRule' in window)) {
    await page.waitForFunction(name=>window.transitions?.includes('::view-transition-group('+name+')'),name)
  }
  await page.goBack()
  await page.waitForURL(base+'services/')
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await link.locator('img').evaluate(img=>getComputedStyle(img).viewTransitionName),'none')
  assert.deepEqual(errors,[])
  console.log('PASS — directory transition, history and reduced motion')
} finally {
  await browser.close()
  server.httpServer.close()
}
