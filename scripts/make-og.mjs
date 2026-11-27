// Generates the social share image (Open Graph / Twitter card) at public/og-image.png, 1200x630.
// The photo (assets/og-photo.jpg) is a square crop of a top-down salad plate, photo by mk s on Unsplash
// (https://unsplash.com/photos/1hmOGCwDewU), used under the Unsplash License.
// Run: node scripts/make-og.mjs   (needs network access once, to load the Inter font)
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const out = fileURLToPath(new URL('../public/og-image.png', import.meta.url))
const photo = readFileSync(fileURLToPath(new URL('../assets/og-photo.jpg', import.meta.url))).toString('base64')
// The app's favicon, shown above the tagline.
const favicon = readFileSync(fileURLToPath(new URL('../public/favicon.svg', import.meta.url)), 'utf8')

const html = `<!doctype html>
<html><head><meta charset="utf-8" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500&display=swap" rel="stylesheet" />
<style>
  :root { --paper:#faf5ec; --ink:#231a14; --tomato:#b93a0b; }
  * { box-sizing: border-box; margin: 0; }
  body { width:1200px; height:630px; background:var(--paper); font-family:'Inter',sans-serif; color:var(--ink);
    display:flex; align-items:center; position:relative; overflow:hidden; }
  .photo { flex:none; width:630px; height:630px; background:url(data:image/jpeg;base64,${photo}) center/cover; }
  .copy { padding:0 48px 18px 60px; }
  .favicon { width:104px; height:104px; margin-bottom:32px; display:block; }
  .favicon svg { width:100%; height:100%; display:block; }
  p { font-size:47px; line-height:1.24; font-weight:500; letter-spacing:-0.5px; }
  .bar { position:absolute; left:630px; right:0; bottom:0; height:18px; background:var(--tomato); }
</style></head>
<body>
  <div class="photo"></div>
  <div class="copy">
    <div class="favicon">${favicon}</div>
    <p>Remember every great meal, and tell your friends exactly where to go.</p>
  </div>
  <div class="bar"></div>
</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.setContent(html, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: out })
await browser.close()
console.log('wrote', out)
