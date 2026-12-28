import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * The game only talks to its own address, and only for the optional sync. This policy makes
 * the browser enforce that: nothing that slipped into the page could reach another server.
 * Build only, because the dev server needs a websocket and inline scripts.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const contentSecurityPolicy: Plugin = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head-prepend',
    },
  ],
}

export default defineConfig({
  base: './',
  // Browsers keep saves per address. A fixed port stops progress from seeming lost after a restart.
  server: { port: 5173, strictPort: true },
  plugins: [react(), tailwindcss(), contentSecurityPolicy],
  build: { assetsInlineLimit: 0, modulePreload: { polyfill: false } },
})
