import { spawnSync } from 'node:child_process'
import { alternates, canonical, locales } from '../lib/data'

// All editions share the same source files. Ignore rebuilds and shallow checkout roots.
function lastContentEdit() {
  const result = spawnSync('git', [
    '--literal-pathspecs', 'log', '-1', '--min-parents=1', '--format=%cI', '--',
    'public/linux-commands-data.json', 'src/lib/quick.json', 'src/lib/examples.json',
    'src/lib/hints.json', 'src/lib/course.ts', 'src/pages/[...lang].astro',
    'src/components/Head.astro', 'src/components/Challenge.astro',
  ], { encoding: 'utf8' })
  return result.status === 0 ? result.stdout.trim() : ''
}

export function GET() {
  const modified = lastContentEdit()
  const links = alternates.map(({ lang, href }) =>
    `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`
  ).join('\n    ')

  const urls = locales.map(lang => `  <url>
    <loc>${canonical(lang)}</loc>${modified ? `\n    <lastmod>${modified}</lastmod>` : ''}
    ${links}
  </url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } })
}
