import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { parseHTML } from 'linkedom'
import { initFooter } from '../src/client/footer.ts'
import { normalize, rank } from '../src/client/search.ts'

const read = file => readFileSync(file, 'utf8')
const { commands, translations, meta } = JSON.parse(read('public/linux-commands-data.json'))
const ui = JSON.parse(read('src/lib/ui.json'))
const quick = JSON.parse(read('src/lib/quick.json'))
const sample = JSON.parse(read('dist/linux-commands-data-with-example.json'))
const examples = JSON.parse(read('src/lib/examples.json'))
test('the downloadable sample catalog keeps its format and uses the current command lines', () => {
  const english = sample.commands.en.flatMap(group => group.commands)
  assert.equal(sample.meta.total_commands, 153)
  assert.equal(english.length, sample.meta.total_commands)
  for (const entry of english) assert.deepEqual(entry.example, Object.keys(examples[entry.name]))
  for (const lang of meta.languages) {
    const entries = sample.commands[lang].flatMap(group => group.commands)
    assert.deepEqual(entries.map(item => item.alias), english.map(item => item.alias))
    const links = new Map(commands[lang].flatMap(group => group.commands.map(item => [item.name, item.link])))
    for (const entry of entries) {
      assert.equal(entry.link, links.get(entry.name))
      assert.equal('example' in entry, lang === 'en')
    }
  }
})

const names = commands.en.flatMap(group => group.commands.map(command => command.name))

test('every command has one to three labeled, single-line examples', () => {
  assert.deepEqual(Object.keys(examples).sort(), [...names].sort())
  for (const [name, lines] of Object.entries(examples)) {
    assert.ok(Object.keys(lines).length >= 1 && Object.keys(lines).length <= 3, name)
    for (const [code, label] of Object.entries(lines)) {
      assert.ok(code.trim() && label.trim(), name)
      assert.doesNotMatch(code, /[\r\n]|\brm -rf\b|\bchmod -R 644\b|\bof=\/dev\/sd|\bmkfs\S* .*\/dev\/sd/, name)
    }
  }
})

const url = lang => meta.base_url + (lang === 'en' ? '' : '/' + lang)
const alternates = Object.fromEntries(meta.languages.map(lang => [lang, url(lang)]))
const languageLinks = { ...alternates, 'x-default': url('en') }
const image = meta.base_url + '/linux-commands-open-graph.png'
const ogLocales = {
  en: 'en_US', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR', ru: 'ru_RU',
  es: 'es_ES', fr: 'fr_FR', pt: 'pt_BR', de: 'de_DE',
}

test('the shared cover is a locally served 1200 × 630 PNG', () => {
  const png = readFileSync('dist/linux-commands-open-graph.png')
  assert.ok(png.equals(readFileSync('public/linux-commands-open-graph.png')))
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
  assert.equal(png.subarray(-8, -4).toString(), 'IEND')
})

test('the README links to each category and uses an example from that section', () => {
  const { document } = parseHTML(read('dist/index.html'))
  const sections = Array.from(document.querySelectorAll('.category'))
  const rows = [...read('README.md').matchAll(/\]\((https:\/\/[^)]+\/#[-\w]+)\).*?`([^`]+)`/g)]
  assert.equal(rows.length, sections.length)
  rows.forEach(([, href, code], i) => {
    const section = sections[i]
    assert.equal(href, meta.base_url + '/#' + section.id)
    assert.ok(Array.from(section.querySelectorAll('code')).some(el => el.textContent === code), code)
  })
})

test('the sitemap lists every canonical locale once and /en remains equivalent to /', () => {
  assert.equal(read('dist/index.html'), read('dist/en.html'))
  const xml = read('dist/sitemap.xml')
  assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), Object.values(alternates))
  assert.doesNotMatch(xml, /<(changefreq|priority)>/)
  const dates = [...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(m => m[1])
  assert.ok(dates.length === 0 || dates.length === meta.languages.length)
  for (const date of dates) assert.ok(Number.isFinite(Date.parse(date)))
  for (const block of xml.split('<url>').slice(1)) {
    assert.equal(block.match(/<xhtml:link /g).length, Object.keys(languageLinks).length)
    for (const [lang, href] of Object.entries(languageLinks)) {
      assert.ok(block.includes('hreflang="' + lang + '" href="' + href + '"'))
    }
  }
  assert.equal(read('dist/robots.txt').trim(), 'User-agent: *\nAllow: /\n\nSitemap: ' + meta.base_url + '/sitemap.xml')
  assert.match(read('dist/404.html'), /noindex/)
})

for (const lang of meta.languages) {
  test(lang + ' renders the complete reference, links and metadata without JavaScript', () => {
    const { document } = parseHTML(read('dist/' + (lang === 'en' ? 'index' : lang) + '.html'))
    const one = selector => document.querySelector(selector)
    const all = selector => Array.from(document.querySelectorAll(selector))
    const t = translations[lang]
    const items = commands[lang].flatMap(g => g.commands)

    assert.equal(new Set(items.map(entry => entry.alias)).size, meta.total_commands)
    assert.deepEqual(items.map(entry => entry.name), names)
    assert.equal(new Set(Object.values(quick[lang].summary)).size, names.length)
    assert.equal(new Set(items.map(entry => entry.description)).size, names.length)
    assert.equal(document.documentElement.lang, lang)
    assert.equal(document.title, t.title)
    assert.deepEqual(all('h1').map(el => el.textContent), [t.h1])
    assert.equal(one('h1').childNodes.length, 1)
    assert.equal(one('.intro p').textContent, t.h1_sub)
    assert.equal(one('link[rel=icon]').href, '/favicon.ico')
    assert.equal(one('header .brand').closest('a').href, 'https://labex.io/learn')
    assert.equal(one('header .site-name').textContent, ui[lang].siteName)
    assert.match(ui[lang].siteName, /Linux/)
    assert.equal(one('header .site-name').href, '#top')
    assert.equal(one('link[rel=canonical]').href, url(lang))
    assert.deepEqual(Object.fromEntries(all('link[hreflang]').map(el => [el.getAttribute('hreflang'), el.href])), languageLinks)
    assert.equal(all('link[hreflang]').length, Object.keys(languageLinks).length)
    assert.match(document.title, /2027/)
    assert.equal(t.og_title, document.title)
    assert.equal(t.twitter_title, document.title)
    assert.deepEqual(all('meta[property="og:locale:alternate"]').map(el => el.content),
      meta.languages.filter(l => l !== lang).map(l => ogLocales[l]))
    const alt = ui[lang].imageAlt
    assert.ok(alt && !alt.includes('2027'))
    for (const [key, expected] of Object.entries({
      description: t.description, keywords: t.keywords, robots: 'index, follow',
      'og:url': url(lang), 'og:locale': ogLocales[lang], 'og:title': t.og_title, 'og:description': t.og_description,
      'og:image': image, 'og:image:type': 'image/png', 'og:image:width': '1200', 'og:image:height': '630',
      'og:image:alt': alt, 'twitter:image': image, 'twitter:image:alt': alt,
      'twitter:card': 'summary_large_image', 'twitter:title': t.twitter_title, 'twitter:description': t.twitter_description,
    })) assert.equal(one('meta[name="' + key + '"],meta[property="' + key + '"]').content, expected, key)

    const [site, page] = JSON.parse(one('script[type="application/ld+json"]').textContent)
    assert.equal(site['@type'], 'WebSite')
    assert.equal(page['@type'], 'CollectionPage')
    assert.equal(page.inLanguage, lang)
    assert.equal(page.url, url(lang))
    assert.equal(page.description, t.description)
    assert.equal(site.description, t.description)
    assert.equal(page.isAccessibleForFree, true)
    assert.deepEqual(page.primaryImageOfPage, {
      '@type': 'ImageObject', '@id': page.url + '#image', url: image, contentUrl: image,
      width: 1200, height: 630, caption: alt, inLanguage: 'en',
    })
    assert.equal(page.mainEntity.numberOfItems, items.length)
    assert.deepEqual(page.mainEntity.itemListElement, items.slice(0, 20).map(({ link, name }, i) => ({
      '@type': 'ListItem', position: i + 1, url: link, name,
    })))
    const prefix = lang === 'en' ? '' : lang + '/'
    assert.equal(one('.hero-actions a.download').href, 'https://labex.io/cheatsheets/pdf/' + prefix + 'linux-cheatsheet.pdf')
    assert.ok(one('footer a[href="https://labex.io/cheatsheets/' + prefix + 'ubuntu"]')?.textContent.includes('Ubuntu'))
    const collection = 'https://labex.io/cheatsheets/' + (lang === 'en' ? '' : lang)
    assert.deepEqual(all('#sites nav a').map(a => a.href), [
      collection, '#top', 'https://labex.io/pythoncheatsheet/' + (lang === 'en' ? '' : lang),
    ])
    assert.equal(one('#sites a[aria-current="location"]').href, '#top')
    assert.equal(one('#sites a[target]'), null)
    const labex = 'https://labex.io' + (lang === 'en' ? '' : '/' + lang)
    const login = one('header a.login')
    assert.equal(login.href, 'https://labex.io/register')
    assert.equal(login.textContent.trim(), ui[lang].login)
    assert.ok(one('footer a[href="' + labex + '/learn/linux"]'))
    const download = one('.hero-actions a.download')
    assert.equal(download.textContent.trim(), t.download_pdf)
    assert.equal(download.getAttribute('hreflang'), lang)
    assert.equal(download.title, ui[lang].pdfHint)
    assert.deepEqual(page.encoding, {
      '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: download.href,
      inLanguage: lang, isAccessibleForFree: true,
    })
    const card = one('main a.course')
    assert.equal(all('.course').length, 1)
    assert.equal(card.querySelector('img').getAttribute('src'), '/course-covers/linux-basic-commands-practice-online.png')
    assert.notEqual(card.querySelector('img').getAttribute('loading'), 'lazy')
    assert.equal(card.href, labex + '/courses/linux-basic-commands-practice-online')
    assert.deepEqual(all('[data-course]').map(a => a.dataset.course), ['header', 'card'])
    for (const link of all('[data-course]')) assert.equal(link.href, card.href)
    const footerLinks = all('#footer a')
    assert.equal(footerLinks.length, 201)
    const roadmapRoot = lang === 'zh' ? 'https://labex.io/zh/roadmaps' : 'https://labex.io/roadmaps'
    assert.equal(footerLinks.filter(a => a.href.startsWith(roadmapRoot + '/')).length, 12)
    assert.equal(new Set(footerLinks.map(a => a.href)).size, footerLinks.length)
    assert.ok(footerLinks.every(a => a.textContent.trim()))
    assert.deepEqual(all('.footer-column').map(c => c.children.length), [1, 2, 2, 2])
    assert.equal(one('.footer-shortcuts'), null)
    const directory = new Set(all('.footer-columns a').map(a => a.href))
    for (const url of [
      lang === 'en' ? '/' : '/' + lang, 'https://labex.io/pythoncheatsheet/' + (lang === 'en' ? '' : lang),
      labex + '/playgrounds/linux', labex + '/free-labs',
    ]) assert.ok(directory.has(url), url)
    for (const url of [collection, roadmapRoot, labex + '/skilltrees', labex + '/learn',
      labex + '/linuxjourney', labex + '/playgrounds']) assert.ok(!directory.has(url), url)
    assert.equal(one('#footer [aria-current="page"]').href, lang === 'en' ? '/' : '/' + lang)
    for (const [category, count] of Object.entries({ learn: 43, courses: 24, 'linuxjourney/courses': 34, playgrounds: 18 })) {
      assert.equal(footerLinks.filter(a => a.href.startsWith(labex + '/' + category + '/')).length, count)
    }
    assert.equal(all('.footer-columns h2').length, 7)
    for (const heading of all('.footer-columns h2')) {
      const button = heading.querySelector('button')
      assert.ok(button.hidden)
      assert.equal(button.getAttribute('aria-label'), heading.textContent.trim())
      assert.equal(button.getAttribute('aria-controls'), heading.nextElementSibling.id)
    }
    assert.equal(one('#viewOnGithub').href, 'https://github.com/labex-labs/linux-cheatsheet')
    assert.ok(one('.signoff h2').textContent)
    assert.equal(all('article details:not([open])').length, names.length)
    const hints = new Map(sample.commands[lang].flatMap(g => g.commands.map(c => [c.alias, c.description])))
    assert.deepEqual(Object.keys(quick[lang].actions), Object.keys(quick.en.actions))
    assert.deepEqual(Object.keys(quick[lang].summary).sort(), [...names].sort())
    for (const [key, text] of Object.entries(quick[lang].actions)) assert.ok(text.trim(), lang + ' · ' + key)

    const ids = all('[id]').map(el => el.id)
    assert.equal(ids.length, new Set(ids).size)
    for (const a of all('a[href^="#"]')) assert.ok(document.getElementById(a.getAttribute('href').slice(1)))
    assert.equal(all('.category').length, commands[lang].length)
    assert.equal(all('article').length, meta.total_commands)
    all('.category').forEach((section, i) => {
      const group = commands[lang][i]
      assert.equal(section.querySelector('h2').textContent, group.category)
      const cards = section.querySelectorAll('article')
      assert.equal(cards.length, group.commands.length)
      cards.forEach((card, j) => {
        const entry = group.commands[j]
        assert.equal(entry.link, labex + '/tutorials/' + entry.alias)
        assert.equal(card.querySelector('h3 a').href, entry.link)
        assert.equal(card.querySelector('h3').textContent, entry.name)
        assert.equal(card.id, 'cmd-' + entry.name)
        assert.equal(card.querySelector('details p').textContent, entry.description)
        assert.equal(card.dataset.hint, hints.get(entry.alias))
        const summary = quick[lang].summary[entry.name]
        assert.ok(summary.trim() && summary.length <= 72, entry.name)
        assert.equal(card.querySelector('summary').textContent, summary)
        const labels = quick[lang].actions
        const snippets = Object.entries(examples[entry.name])
        assert.deepEqual(Array.from(card.querySelectorAll('.snippet small'), el => el.textContent),
          snippets.map(([, label]) => labels[label] ?? label))
        assert.deepEqual(Array.from(card.querySelectorAll('code'), el => el.textContent), Object.keys(examples[entry.name]))
        assert.equal(card.querySelectorAll('.snippet button').length, snippets.length)
      })
    })
  })
}

test('search prefers names, respects case-sensitive flags and supports localized tasks', () => {
  const df = { name: 'df', description: '显示磁盘空间', examples: 'df -h' }
  const other = { name: 'dfx', description: '', examples: '' }
  assert.ok(rank(df, ['df']) < rank(other, ['df']))
  assert.equal(rank(df, ['df', '-H']), Infinity)
  assert.ok(Number.isFinite(rank(df, ['df', '-h'])))
  assert.ok(Number.isFinite(rank(df, ['磁盘空间'])))
  assert.equal(normalize('Réseau'), 'reseau')
})

test('task labels and flags find the corresponding published cards', () => {
  const { document } = parseHTML(read('dist/zh.html'))
  const cards = Array.from(document.querySelectorAll('article'), card => ({
    name: card.querySelector('h3').textContent,
    description: normalize(Array.from(card.querySelectorAll('summary, small'), el => el.textContent).join(' ')),
    examples: Array.from(card.querySelectorAll('code'), el => el.textContent).join('\n'),
  }))
  for (const [query, expected] of [['8080 监听', 'lsof'], ['sed -i.bak', 'sed'], ['交集 comm', 'comm']]) {
    const matches = cards.filter(card => Number.isFinite(rank(card, query.split(' '))))
    assert.ok(matches.some(card => card.name === expected), query)
  }
})

test('footer groups open and close independently on mobile', () => {
  const { document } = parseHTML(read('dist/zh.html'))
  initFooter(document)
  const buttons = Array.from(document.querySelectorAll('.footer-columns button'))
  assert.equal(buttons.length, 7)
  assert.ok(buttons.every(b => !b.hidden && b.getAttribute('aria-expanded') === 'false'))
  buttons[0].click()
  assert.equal(buttons[0].getAttribute('aria-expanded'), 'true')
  assert.equal(buttons[1].getAttribute('aria-expanded'), 'false')
  buttons[0].click()
  assert.equal(buttons[0].getAttribute('aria-expanded'), 'false')
})
