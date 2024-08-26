import { extract } from '@extractus/article-extractor'
import { writeFile } from 'node:fs/promises'
import { cleanHTML } from './utils/clean-text.js'

const article = await extract('https://stripe.com/docs/development/get-started')

article.content = cleanHTML(article.content)
await writeFile('output.json', JSON.stringify(article, null, 2))
