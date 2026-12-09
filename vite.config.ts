import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'

function localApiDevPlugin(): Plugin {
  return {
    name: 'local-vercel-api-dev',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      if (env.DATABASE_URL && !process.env.DATABASE_URL) {
        process.env.DATABASE_URL = env.DATABASE_URL
      }
      if (env.POSTGRES_URL && !process.env.POSTGRES_URL) {
        process.env.POSTGRES_URL = env.POSTGRES_URL
      }

      const apiModuleMap: Record<string, string> = {
        '/api/tasks': './api/tasks.ts',
        '/api/announcements': './api/announcements.ts',
        '/api/properties': './api/properties.ts',
        '/api/property-items': './api/property-items.ts',
      }

      server.middlewares.use(async (req, res, next) => {
        const reqUrl = req.url ?? ''
        const pathname = reqUrl.split('?')[0]
        const modulePath = apiModuleMap[pathname]
        if (!modulePath) {
          next()
          return
        }

        try {
          const mod = (await server.ssrLoadModule(modulePath)) as Record<
            string,
            ((request: Request) => Promise<Response>) | undefined
          >
          const method = (req.method ?? 'GET').toUpperCase()
          const handler = mod[method]

          if (!handler) {
            res.statusCode = 405
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'Method Not Allowed' }))
            return
          }

          const chunks: Buffer[] = []
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          }
          const rawBody = Buffer.concat(chunks)

          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') {
              headers.set(key, value)
            } else if (Array.isArray(value)) {
              headers.set(key, value.join(', '))
            }
          }

          const fullUrl = `http://${req.headers.host ?? 'localhost'}${reqUrl}`
          const request = new Request(fullUrl, {
            method,
            headers,
            body:
              method === 'GET' || method === 'HEAD' || rawBody.length === 0
                ? undefined
                : rawBody,
          })

          const response = await handler(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => {
            res.setHeader(key, value)
          })
          const text = await response.text()
          res.end(text)
        } catch (err) {
          console.error('Local API dev middleware error:', err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Error interno en la API local.' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localApiDevPlugin()],
})
