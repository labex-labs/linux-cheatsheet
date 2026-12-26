import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://linux-commands.labex.io',
  output: 'static',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  vite: { server: { proxy: { '/api/game': 'http://127.0.0.1:8790' } } },
})
