import { extractRecipeFromHtml, recipeFromReadable, assertPublicHttpUrl } from '../src/utils/recipePage.js'

const MAX_BYTES = 1_500_000

async function readBody(response, maxBytes) {
  const reader = response.body?.getReader()
  if (!reader) return ''
  const chunks = []
  let received = 0
  while (received < maxBytes) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    chunks.push(Buffer.from(value))
  }
  reader.cancel().catch(() => {})
  return Buffer.concat(chunks).toString('utf8')
}

export function recipeProxy() {
  const handle = async (req, res, next) => {
    const requestUrl = new URL(req.url || '/', 'http://127.0.0.1')
    if (requestUrl.pathname !== '/api/recipe') return next()
    try {
      const pageUrl = assertPublicHttpUrl(requestUrl.searchParams.get('url'))
      const response = await fetch(pageUrl, {
        redirect: 'follow',
        headers: {
          Accept: 'text/html,application/xhtml+xml',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        },
      })
      let recipe = null
      if (!response.ok) response.body?.cancel().catch(() => {})
      if (response.ok) {
        const html = await readBody(response, MAX_BYTES)
        recipe = extractRecipeFromHtml(html)
      }
      if (!recipe) {
        const readable = await fetch(`https://r.jina.ai/${pageUrl}`, {
          headers: { Accept: 'text/plain' },
        })
        if (readable.ok) {
          const markdown = await readBody(readable, MAX_BYTES)
          recipe = recipeFromReadable(markdown, pageUrl)
        }
      }
      if (!recipe) {
        res.statusCode = response.ok ? 422 : 502
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          error: response.ok
            ? 'That page has no recipe Hands Off can read.'
            : 'That site blocked the read, and the backup reader did not return a recipe.',
        }))
        return
      }
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(recipe))
    } catch (error) {
      res.statusCode = 400
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: error.message || 'Could not open that link.' }))
    }
  }

  return {
    name: 'recipe-proxy',
    configureServer(server) {
      server.middlewares.use(handle)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle)
    },
  }
}
