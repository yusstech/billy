import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { preview } from 'vite'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { tasks } from '../site/tasks.js'

const server = await preview({root:'site',build:{outDir:'../dist'},preview:{host:'127.0.0.1',port:0}})
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel:'chrome'})
try {
  const context = await browser.newContext({reducedMotion:'reduce'})
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  const whatsapp = 'https://wa.me/2349049606060?text=Hi%20Billy'
  await context.route('https://wa.me/**', route => route.fulfill({status:200,body:'Link check'}))
  const get = selector => page.locator(selector)
  const visit = route => page.goto(new URL(route,base).href)
  await visit('/')
  const routes = await get('#options a, footer nav a').evaluateAll(links => [...new Set(links.map(a=>a.pathname))])
  assert.equal(routes.length,15)
  const targets = new Map()
  const links = new Set()
  const titles = new Set()
  for (const route of ['/', ...routes]) {
    await visit(route)
    const title = await page.title()
    assert(title && !titles.has(title))
    titles.add(title)
    assert.equal(await get('main h1').count(),1)
    assert.equal(await get('header .small').getAttribute('href'),whatsapp)
    for (const link of await get('a[href^="https://wa.me/"]').all()) {
      assert.equal(await link.getAttribute('href'),whatsapp)
      assert.equal(await link.getAttribute('target'),'_blank')
      assert.equal(await link.getAttribute('rel'),'noopener noreferrer')
    }
    assert(await get('meta[name=description]').getAttribute('content'))
    const hrefs = await get('a').evaluateAll(anchors => anchors.map(a=>a.href))
    hrefs.forEach(href=>links.add(href))
    targets.set(route,await get('[id]').evaluateAll(nodes=>nodes.map(el=>el.id)))
    if (route === '/') continue
    assert.equal(await get('footer a[aria-current=page], #options a[aria-current=page]').count() > 0,true)
    assert.doesNotMatch(await page.evaluate(()=>document.body.textContent + Array.from(document.querySelectorAll('[aria-label]'), el => el.ariaLabel).join(' ')),/\b(?:samples?|simulations?)\b/i)
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()}))
      await document.fonts.ready
    })
    for (const width of [320,390,768,1024,1440]) {
      await page.setViewportSize({width,height:844})
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,route+' at '+width)
      if ([390,1440].includes(width)) {
        const scan = await new AxeBuilder({page}).analyze()
        assert.deepEqual(scan.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[],route+' at '+width)
      }
    }
    console.log('PASS',route)
  }
  for (const href of links) {
    const dest = new URL(href)
    if (!href.startsWith(base)) assert.equal(href,'https://wa.me/2349049606060?text=Hi%20Billy')
    else {
      assert(targets.has(dest.pathname),href)
      if (dest.hash) assert(targets.get(dest.pathname).includes(dest.hash.slice(1)),href)
    }
  }
  await page.setViewportSize({width:390,height:844})
  await visit('/help/#status')
  await get('#status[open]').waitFor()
  await get('#query').fill('Data bundle')
  assert.equal(await get('#answers details:visible').count(),1)
  await get('#networks summary').press('Enter')
  assert(await get('#networks p').isVisible())
  await get('#query').fill('zzzzzz')
  assert.match(await get('#matches').textContent(),/No questions/)
  await get('#reset').click()
  assert.equal(await get('#answers details:visible').count(),13)
  assert(await get('#query').evaluate(el=>el === document.activeElement))
  await get('#menu').press('Enter')
  await get('#services-button').press('Space')
  await page.keyboard.press('Escape')
  assert(!await get('#options').isVisible())
  await page.keyboard.press('Escape')
  assert(!await get('#navigation').isVisible())
  await page.emulateMedia({reducedMotion:'no-preference'})
  for (const task of [...tasks, {href:'/referrals/'}]) {
    await visit(task.href)
    if (task.href.startsWith('/services/')) {
      await get('.story-frame').scrollIntoViewIfNeeded()
      await get('.story-result:not(:empty)').waitFor()
    }
    const [popup] = await Promise.all([page.waitForEvent('popup'),get('.lead .chat').click()])
    await popup.waitForLoadState()
    assert.equal(popup.url(),whatsapp)
    await popup.close()
  }
  await visit('/wallet/?style=b')
  await get('header .brand').click()
  await get('.scene[data-direction=B]').waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS — links, help, keyboard, illustrations and WhatsApp actions')
} finally {
  await browser.close()
  server.httpServer.close()
}
