import { writeFile } from 'fs/promises'
import { chromium } from 'playwright'
import { cleanHTML } from './utils/clean-text.js'

let fileNumber = 1
let visitedUrls = new Set()

const scrapper = async (url) => {
  if (visitedUrls.has(url) || !url.startsWith('http')) {
    return
  }
  visitedUrls.add(url)

  const browser = await chromium.launch()

  const page = await browser.newPage()

  await page.goto(url)

  let links = await page.evaluate(() => {
    const anchors = document.querySelectorAll('a')
    return Array.from(anchors).map((anchor) => anchor.href)
  })

  links = [
    ...new Set(
      links
        .filter(Boolean)
        .map((link) => {
          try {
            const url = new URL(link)
            return url.origin + url.pathname
          } catch (err) {
            return null
          }
        })
        .filter(Boolean)
    )
  ]

  console.log(`scraping ${url}`)
  await writeFile(`${fileNumber}.txt`, cleanHTML(await page.content()))
  fileNumber++
  for await (const link of links) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    if (link) {
      await scrapper(link)
    }
  }

  await page.close()
  await browser.close()
}

scrapper('https://stripe.com/docs/development/get-started')
