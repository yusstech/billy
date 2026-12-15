import {preview} from 'vite'
import {chromium,devices} from 'playwright'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({root:'site',build:{outDir:'../dist'},preview:{host:'127.0.0.1',port:0}})
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel:'chrome'})
const url = server.resolvedUrls.local[0]
try {
  for(const style of ['a','b']) {
    const page = await browser.newPage({...devices['Pixel 5']})
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:140,downloadThroughput:500000,uploadThroughput:150000,connectionType:'cellular4g'})
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
    await page.addInitScript(()=>{
      window.lab={lcp:0,layoutShifts:0}
      new PerformanceObserver(list=>{
        for(const e of list.getEntries()) window.lab.lcp=e.startTime
      }).observe({type:'largest-contentful-paint',buffered:true})
      new PerformanceObserver(list=>{
        for(const e of list.getEntries()) if(!e.hadRecentInput)window.lab.layoutShifts+=e.value
      }).observe({type:'layout-shift',buffered:true})
    })
    await page.goto(url+'?style='+style,{waitUntil:'networkidle'})
    console.log(style,'Pixel 5 emulation, 4× CPU slowdown, 4 Mbps, 140ms latency',await page.evaluate(()=>window.lab))
    await page.locator('.play').tap()
    await page.locator('#advance').tap()
    await page.locator('#panel [role=status] svg').waitFor()
    await page.close()
  }
  // Reflow equivalent of a 1440 × 900 display with 200% browser zoom.
  const zoom = await browser.newPage({viewport:{width:720,height:450},deviceScaleFactor:2,reducedMotion:'reduce'})
  await zoom.goto(url,{waitUntil:'networkidle'})
  await zoom.locator('#menu').click()
  await zoom.locator('#services-button').click()
  await zoom.locator('#options a').last().click()
  assert.equal(await zoom.locator('#wallet .chat').getAttribute('href'),'https://wa.me/2349049606060?text=Hi%20Billy')
  await zoom.locator('header .brand').click()
  await zoom.locator('.play').click()
  await zoom.locator('#task-5').click()
  await zoom.locator('#advance').click()
  assert.equal(await zoom.evaluate(()=>document.documentElement.scrollWidth),720)
  assert.match(await zoom.locator('#panel [role=status]').textContent(),/24,500/)
  console.log('PASS — 200% equivalent reflow, navigation and balance')
} finally {
  await browser.close()
  server.httpServer.close()
}
