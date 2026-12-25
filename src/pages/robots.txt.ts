import { base } from '../lib/data'

export function GET() {
  return new Response('User-agent: *\nAllow: /\n\nSitemap: ' + base + '/sitemap.xml\n')
}
