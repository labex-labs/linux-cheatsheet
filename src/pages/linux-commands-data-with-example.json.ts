import { categories, language_map, locales, meta, translations, type Locale } from '../lib/data'

// Only English entries carry the example arrays shared across languages.
function sampleGroups(lang: Locale) {
  return categories(lang).map(group => ({
    category: group.title,
    commands: group.commands.filter(command => command.hint).map(({ name, alias, link, hint, examples }) => ({
      name, alias, link, description: hint,
      ...(lang === 'en' && { example: examples.map(({ code }) => code) }),
    })),
  })).filter(group => group.commands.length)
}

export function GET() {
  const commands = Object.fromEntries(locales.map(lang => [lang, sampleGroups(lang)]))
  const total_commands = commands.en.reduce((sum, group) => sum + group.commands.length, 0)
  const labels = Object.fromEntries(locales.map(lang => {
    const { more_cheatsheets, ...original } = translations[lang]
    return [lang, original]
  }))
  return Response.json({
    meta: { ...meta, total_commands, generated_at: new Date().toISOString() },
    translations: labels, commands, language_map,
  })
}
