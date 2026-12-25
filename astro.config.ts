import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://linux-commands.labex.io',
  output: 'static',
  build: { format: 'file' },
  devToolbar: { enabled: false },
})
