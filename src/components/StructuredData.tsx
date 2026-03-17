import { getBaseUrl, getCommandsByLang, getTranslationsByLang } from '@/lib/data';

interface StructuredDataProps {
  lang: string;
}

export function StructuredData({ lang }: StructuredDataProps) {
  const translations = getTranslationsByLang(lang);
  const categories = getCommandsByLang(lang);
  const baseUrl = getBaseUrl();
  const url = lang === 'en' ? baseUrl : `${baseUrl}/${lang}`;
  const itemListElement = categories
    .flatMap((category) => category.commands)
    .slice(0, 20)
    .map((command, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: command.link,
      name: command.name,
    }));

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: translations.title,
      description: translations.description,
      url,
      inLanguage: lang,
      publisher: {
        '@type': 'Organization',
        name: 'LabEx',
        url: 'https://labex.io',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: translations.h1,
      description: translations.description,
      url,
      inLanguage: lang,
      isPartOf: {
        '@type': 'WebSite',
        name: translations.title,
        url,
      },
      about: {
        '@type': 'Thing',
        name: 'Linux Commands',
      },
      mainEntity: {
        '@type': 'ItemList',
        name: translations.h1,
        numberOfItems: categories.reduce((total, category) => total + category.commands.length, 0),
        itemListElement,
      },
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
