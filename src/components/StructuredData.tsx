import { getBaseUrl, getTranslationsByLang } from '@/lib/data';

interface StructuredDataProps {
  lang: string;
}

export function StructuredData({ lang }: StructuredDataProps) {
  const translations = getTranslationsByLang(lang);
  const baseUrl = getBaseUrl();
  const url = lang === 'en' ? baseUrl : `${baseUrl}/${lang}`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: translations.title,
    description: translations.description,
    url: url,
    applicationCategory: 'ReferenceApplication',
    operatingSystem: 'Linux',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: 'LabEx',
      url: 'https://labex.io',
    },
    inLanguage: lang,
    about: {
      '@type': 'Thing',
      name: 'Linux Commands',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

