import { canonical, locales } from '../lib/data'

export function GET() {
  const modified = new Date().toISOString()
  const alternates = locales.map(lang =>
    `<xhtml:link rel="alternate" hreflang="${lang}" href="${canonical(lang)}"/>`
  ).join('\n    ')

  const urls = locales.map(lang => `  <url>
    <loc>${canonical(lang)}</loc>
    ${alternates}
    <lastmod>${modified}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${lang === 'en' ? '1' : '0.9'}</priority>
  </url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } })
}
