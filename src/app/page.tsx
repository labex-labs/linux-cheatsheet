import { getCommandsByLang, getTranslationsByLang, getAllLanguages, getBaseUrl, getPdfUrl } from '@/lib/data';
import { CategorySection } from '@/components/CategorySection';
import { LanguageSelector } from '@/components/LanguageSelector';
import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const translations = getTranslationsByLang('en');
  const languages = getAllLanguages();
  const baseUrl = getBaseUrl();

  return {
    title: translations.title,
    description: translations.description,
    keywords: translations.keywords,
    openGraph: {
      title: translations.og_title,
      description: translations.og_description,
      url: baseUrl,
      siteName: 'LabEx',
      locale: 'en',
      alternateLocale: languages.filter((l) => l !== 'en'),
    },
    twitter: {
      card: 'summary_large_image',
      title: translations.twitter_title,
      description: translations.twitter_description,
    },
    alternates: {
      canonical: baseUrl,
      languages: Object.fromEntries(
        languages.map((l) => [
          l,
          l === 'en' ? baseUrl : `${baseUrl}/${l}`,
        ])
      ),
    },
  };
}

export default async function RootPage() {
  const categories = getCommandsByLang('en');
  const translations = getTranslationsByLang('en');
  const languages = getAllLanguages();
  const pdfUrl = getPdfUrl();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 truncate tracking-tight">
                {translations.h1}
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 hidden sm:block leading-relaxed">
                {translations.h1_sub}
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#2e7eee] text-white rounded-lg hover:bg-[#1e6ede] transition-colors text-xs sm:text-sm font-medium whitespace-nowrap"
              >
                {translations.download_pdf}
              </a>
              <LanguageSelector currentLang="en" languages={languages} />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {categories.map((category, index) => (
          <CategorySection key={index} category={category} />
        ))}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div
            className="text-sm text-gray-600 text-center"
            dangerouslySetInnerHTML={{ __html: translations.copyright }}
          />
        </div>
      </footer>
    </div>
  );
}
