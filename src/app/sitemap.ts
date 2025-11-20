import { MetadataRoute } from 'next';
import { getAllLanguages, getBaseUrl } from '@/lib/data';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = getAllLanguages();
  const baseUrl = getBaseUrl();
  const lastmod = new Date().toISOString().split('T')[0];

  const urls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: lastmod,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: {
        languages: Object.fromEntries(
          languages.map((lang) => [
            lang,
            lang === 'en' ? baseUrl : `${baseUrl}/${lang}`,
          ])
        ),
      },
    },
  ];

  languages.forEach((lang) => {
    if (lang !== 'en') {
      urls.push({
        url: `${baseUrl}/${lang}`,
        lastModified: lastmod,
        changeFrequency: 'daily',
        priority: 1.0,
        alternates: {
          languages: Object.fromEntries(
            languages.map((l) => [
              l,
              l === 'en' ? baseUrl : `${baseUrl}/${l}`,
            ])
          ),
        },
      });
    }
  });

  return urls;
}

