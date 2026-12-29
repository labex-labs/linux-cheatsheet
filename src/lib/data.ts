import { readFileSync } from 'node:fs'
import type catalog from '../../public/linux-commands-data.json'
import searchHints from './hints.json'
import quick from './quick.json'
import cards from './examples.json'

// The page and downloadable sample catalog share the same command lines.
const examples: Record<string, Record<string, string>> = cards
export const { meta, commands, translations, language_map }: typeof catalog =
  JSON.parse(readFileSync('public/linux-commands-data.json', 'utf8'))

export type Locale = keyof typeof translations
export const locales = meta.languages as Locale[]
export const pathFor = (lang: Locale) => lang === 'en' ? '/' : '/' + lang
export const collectionUrl = (lang: Locale) => 'https://labex.io/cheatsheets' + pathFor(lang)
export const canonical = (lang: Locale) => meta.base_url + (lang === 'en' ? '' : '/' + lang)
export const pdfUrl = (lang: Locale) => lang === 'en' ? meta.pdf_url
  : new URL(lang + '/linux-cheatsheet.pdf', meta.pdf_url).href
export const base = meta.base_url
export const alternates = [...locales.map(lang => ({ lang, href: canonical(lang) })),
  { lang: 'x-default', href: canonical('en') }]
export const ogLocales: Record<Locale, string> = {
  en: 'en_US', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR', ru: 'ru_RU',
  es: 'es_ES', fr: 'fr_FR', pt: 'pt_BR', de: 'de_DE',
}

export function categories(lang: Locale) {
  const hints: Record<string, string | undefined> = searchHints[lang]
  const { summary, actions }: Record<'summary' | 'actions', Record<string, string>> = quick[lang]
  return commands[lang].map(group => ({
    title: group.category,
    commands: group.commands.map(command => ({
      ...command,
      hint: hints[command.name],
      summary: summary[command.name],
      examples: Object.entries(examples[command.name]).map(([code, label]) => ({
        code, label: actions[label] ?? label,
      })),
    })),
  }))
}
