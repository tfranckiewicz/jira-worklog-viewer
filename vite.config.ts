import { defineConfig, type Plugin, type ViteDevServer } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import https from 'node:https'
import type { IncomingMessage, ServerResponse } from 'node:http'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), jiraDevProxy()],
})

function jiraDevProxy(): Plugin {
  return {
    name: 'jira-dev-proxy',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (!req.url?.startsWith('/jira-proxy/')) {
          next()
          return
        }

        const proxyPath = req.url.slice('/jira-proxy/'.length)
        const firstSlash = proxyPath.indexOf('/')

        if (firstSlash === -1) {
          res.writeHead(400)
          res.end('Invalid Jira proxy URL.')
          return
        }

        const domain = decodeURIComponent(proxyPath.slice(0, firstSlash))
        const path = proxyPath.slice(firstSlash)

        if (!/^[a-z0-9.-]+\.atlassian\.net$/i.test(domain)) {
          res.writeHead(400)
          res.end('Only atlassian.net Jira Cloud domains are allowed.')
          return
        }

        const headers = { ...req.headers }
        delete headers.host
        delete headers.origin
        delete headers.referer
        delete headers.connection
        delete headers.cookie
        delete headers['sec-fetch-dest']
        delete headers['sec-fetch-mode']
        delete headers['sec-fetch-site']
        delete headers['sec-fetch-user']

        headers['x-atlassian-token'] = 'no-check'

        const proxyReq = https.request(
          {
            hostname: domain,
            path,
            method: req.method,
            headers,
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode ?? 500, proxyRes.headers)
            proxyRes.pipe(res)
          },
        )

        proxyReq.on('error', (error) => {
          res.writeHead(502, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ message: `Jira proxy error: ${error.message}` }))
        })

        req.pipe(proxyReq)
      })
    },
  }
}
