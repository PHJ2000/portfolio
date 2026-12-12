import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { strict as assert } from 'node:assert'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { serve } from './preview.mjs'
import { prUrl } from './records.mjs'

const { web, url } = await serve()
const browser = await chromium
  .launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined })
  .catch((err) => {
    web.close()
    throw err
  })
const problems = []
const expected = JSON.parse(readFileSync('_studio/merged.json')).records
const sizes = [320, 360, 390, 560, 768, 811, 960, 1024, 1376, 1600]
async function open(width, js = true) {
  const context = await browser.newContext({
    viewport: { width, height: 844 },
    locale: 'ko-KR',
    javaScriptEnabled: js,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(7000)
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text().slice(0, 100))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push('asset ' + r.status() + ' ' + r.url())
  })
  await page.route(/^https?:/, (r) => {
    if (
      !r
        .request()
        .url()
        .startsWith(new URL(url).origin + '/')
    ) {
      problems.push('external request')
      return r.abort()
    }
    return r.continue()
  })
  return { page, context }
}
async function inspect(page, axe = false) {
  const issues = await page.evaluate(async () => {
    await document.fonts.ready
    const errors = []
    if (document.documentElement.scrollWidth > innerWidth + 1)
      errors.push('page overflow')
    if (
      ![...document.fonts].some(
        (x) => x.family === 'PHJ' && x.status === 'loaded',
      )
    )
      errors.push('font')
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id)
    if (new Set(ids).size !== ids.length) errors.push('duplicate id')
    for (const link of document.querySelectorAll('a[href^="#"]')) {
      if (!document.getElementById(link.hash.slice(1))) errors.push(link.hash)
    }
    for (const el of document.querySelectorAll(
      ':is(h1,h2,h3,p):not(.sr),.figure,.drawing,.button,.bar-top nav,.bar-top .wrap,.records a,.filters,.actions',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        errors.push(el.tagName + '.' + el.className + ' overflow')
    }
    return errors
  })
  assert.deepEqual(
    issues,
    [],
    page.url() + ' ' + page.viewportSize().width + ': ' + issues,
  )
  if (axe) {
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    assert.deepEqual(
      report.violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
      [],
    )
  }
}
try {
  for (const width of sizes) {
    const { page, context } = await open(width)
    const audit = width === 390 || width === 1376
    await page.goto(url)
    await inspect(page, audit)
    await page.locator('[aria-controls=queries]').press('Enter')
    await inspect(page)
    await page.locator('#queries a').press('Enter')
    await page.waitForURL('**/#wigul-query')
    assert.equal(
      await page.locator('#wigul-query details').evaluate((e) => e.open),
      true,
    )
    await page.goto(url + 'index.html#beach-email')
    await page.locator('#beach-email details[open]').waitFor()
    await page.locator('.language').click()
    await page.waitForURL('**/en.html#beach-email')
    await page.locator('#beach-email details[open]').waitFor()
    await page.locator('#beach .expand').click()
    assert.equal(await page.locator('#beach details[open]').count(), 4)
    await inspect(page, audit)
    await page.locator('#beach .expand').click()
    assert.equal(await page.locator('#beach details[open]').count(), 0)
    await page.locator('#beach .browse').click()
    assert.equal(
      await page.locator('[data-group=beach]').getAttribute('aria-pressed'),
      'true',
    )
    await inspect(page, audit)
    await page.locator('input[type=search]').fill('Beach #155')
    assert.equal(await page.locator('.records li').count(), 1)
    await page.locator('.language').click()
    assert.equal(
      await page.locator('input[type=search]').inputValue(),
      'Beach #155',
    )
    await page.locator('.clear').click()
    await inspect(page, audit)
    await page.locator('[data-group=external]').click()
    await page.locator('select').selectOption('repo')
    await page.locator('.next').click()
    await page.reload()
    assert.ok(page.url().includes('page=2'))
    assert.equal(await page.locator('select').inputValue(), 'repo')
    await page.locator('input').fill('<b>unmatched</b>')
    await page.locator('.empty').waitFor()
    assert.equal(await page.locator('.records li').count(), 0)
    await page.locator('.clear').click()
    if (audit) {
      const seen = []
      for (let i = 0; i < Math.ceil(expected.length / 20); i++) {
        await inspect(page)
        seen.push(
          ...(await page
            .locator('.records a')
            .evaluateAll((nodes) => nodes.map((n) => n.href))),
        )
        if (i + 1 < Math.ceil(expected.length / 20))
          await page.locator('.next').click()
      }
      assert.deepEqual(
        seen,
        expected.map((x) => prUrl(x.repo, x.id)),
      )
      assert.ok(await page.locator('.next').isDisabled())
      await page.locator('select').selectOption('old')
      assert.equal(
        await page.locator('.records a').first().getAttribute('href'),
        seen.at(-1),
      )
    }
    console.log(width, 'px', audit ? '+ axe and full PR index' : 'OK')
    await context.close()
  }
  for (const js of [true, false]) {
    const { page, context } = await open(390, js)
    for (const file of ['index.html', 'en.html', 'prs.html', 'prs-en.html']) {
      await page.goto(pathToFileURL(resolve(file)).href)
      await inspect(page)
      if (!js && file.startsWith('prs'))
        assert.equal(await page.locator('.records li').count(), expected.length)
      if (!file.startsWith('prs')) {
        if (js) {
          assert.equal(await page.locator('.hero [href^="mailto:"]').count(), 1)
          const target =
            file === 'index.html' ? 'portfolio.pdf' : 'portfolio-en.pdf'
          const location = pathToFileURL(resolve(target)).href
          assert.equal(
            await page.locator('.actions [download]').evaluate((a) => a.href),
            location,
          )
          await page.locator('.actions [download]').click()
          await page.waitForURL(location)
          await page.goto(url + file)
          const download = page.waitForEvent('download')
          await page.locator('.actions [download]').click()
          const item = await download
          assert.equal(item.suggestedFilename(), target)
          assert.equal(await item.failure(), null)
          assert.ok(
            readFileSync(await item.path()).equals(readFileSync(target)),
          )
        } else {
          await page.locator('#beach-email summary').click()
          await page.locator('#beach-email .entries').waitFor()
        }
      }
    }
    console.log('file:// scripts', js)
    await context.close()
  }
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
  web.close()
}
