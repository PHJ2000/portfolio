import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
})
try {
  const finished = []
  for (const [file, name] of [
    ['index.html', 'portfolio.pdf'],
    ['en.html', 'portfolio-en.pdf'],
  ]) {
    const page = await browser.newPage()
    await page.emulateMedia({ media: 'print' })
    await page.goto(pathToFileURL(resolve(file)).href)
    const sizes = await page.evaluate(async () => {
      await document.fonts.ready
      if (
        ![...document.fonts].some(
          (f) => f.family === 'PHJ' && f.status === 'loaded',
        )
      )
        throw Error('Font missing')
      const sheets = [...document.querySelectorAll('.sheet')]
      return sheets.map((s) => {
        const box = s.getBoundingClientRect()
        const footer = s.querySelector('.folio').getBoundingClientRect()
        const bottom = s
          .querySelector('.paper-body')
          .getBoundingClientRect().bottom
        return [
          Math.round(box.bottom - footer.bottom),
          Math.round(footer.top - bottom),
          s.scrollWidth - s.clientWidth,
        ]
      })
    })
    console.log(name, 'bottom, gap and horizontal overflow (px)', sizes)
    const data = await page.pdf({
      preferCSSPageSize: true,
      format: 'A4',
      printBackground: true,
      tagged: true,
      outline: true,
    })
    if (
      sizes.length !== 4 ||
      sizes.some(([margin, gap, extra]) => margin < 32 || gap < 5 || extra > 1)
    )
      throw Error('Content exceeds the A4 page budget.')
    finished.push([name, data])
    await page.close()
  }
  for (const [name, data] of finished) writeFileSync(name, data)
} finally {
  await browser.close()
}
