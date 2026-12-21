// Usage: NODE_PATH=$(npm root -g) node scripts/offline_check.cjs dist/index.html <outdir>
// Opens the built file with all non-file requests blocked, lists what it tried
// to fetch, and saves desktop and phone screenshots.
const { chromium } = require('playwright')
const path = require('path')
;(async () => {
  const [file, outdir] = process.argv.slice(2)
  const browser = await chromium.launch()
  const results = {}
  for (const [name, viewport] of [['desktop', { width: 1440, height: 1000 }], ['phone', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport })
    const external = []
    const errors = []
    await page.route('**/*', route => {
      const u = route.request().url()
      if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return route.continue()
      external.push(u)
      return route.abort()
    })
    page.on('pageerror', e => errors.push(String(e)))
    await page.goto('file://' + path.resolve(file))
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${outdir}/${name}.png`, fullPage: name === 'desktop' })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    results[name] = { blockedRequests: [...new Set(external)], pageErrors: errors, horizontalOverflowPx: overflow }
    await page.close()
  }
  console.log(JSON.stringify(results, null, 2))
  await browser.close()
})()
