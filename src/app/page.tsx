import { getCommandsByLang, getTranslationsByLang, getAllLanguages, getBaseUrl, getPdfUrl } from '@/lib/data';
import { CategorySection } from '@/components/CategorySection';
import { Header } from '@/components/Header';
import { PracticeCta } from '@/components/PracticeCta';
import { StructuredData } from '@/components/StructuredData';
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
      images: [
        {
          url: "https://cdn.jsdelivr.net/gh/labex-labs/files@master/images/linux-commands-open-graph.png",
          width: 1200,
          height: 630,
          alt: translations.og_title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: translations.twitter_title,
      description: translations.twitter_description,
      images: ["https://cdn.jsdelivr.net/gh/labex-labs/files@master/images/linux-commands-open-graph.png"],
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
    <>
      <StructuredData lang="en" />
      <div className="min-h-screen">
        <Header
          title={translations.h1}
          subtitle={translations.h1_sub}
          downloadPdfText={translations.download_pdf}
          moreCheatsheetsText={translations.more_cheatsheets}
          pdfUrl={pdfUrl}
          currentLang="en"
          languages={languages}
        />
        <PracticeCta lang="en" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {categories.map((category, index) => (
          <CategorySection key={index} category={category} exampleText={translations.example} />
        ))}
      </main>

      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200/60 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div
            className="text-sm text-gray-500 text-center"
            dangerouslySetInnerHTML={{ __html: translations.copyright }}
          />
        </div>
      </footer>
      </div>
    </>
  );
}
