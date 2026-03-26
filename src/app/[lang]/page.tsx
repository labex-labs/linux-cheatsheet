import { getCommandsByLang, getTranslationsByLang, getAllLanguages, getBaseUrl, getPdfUrl } from '@/lib/data';
import { CategorySection } from '@/components/CategorySection';
import { Header } from '@/components/Header';
import { PracticeCta } from '@/components/PracticeCta';
import { StructuredData } from '@/components/StructuredData';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateStaticParams() {
  const languages = getAllLanguages();
  return languages.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const languages = getAllLanguages();
  
  if (!languages.includes(lang)) {
    return {};
  }

  const translations = getTranslationsByLang(lang);
  const baseUrl = getBaseUrl();
  const url = lang === 'en' ? baseUrl : `${baseUrl}/${lang}`;

  return {
    title: translations.title,
    description: translations.description,
    keywords: translations.keywords,
    openGraph: {
      title: translations.og_title,
      description: translations.og_description,
      url,
      siteName: 'LabEx',
      locale: lang,
      alternateLocale: languages.filter((l) => l !== lang),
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
      canonical: url,
      languages: Object.fromEntries(
        languages.map((l) => [
          l,
          l === 'en' ? baseUrl : `${baseUrl}/${l}`,
        ])
      ),
    },
  };
}

export default async function HomePage({ params }: PageProps) {
  const { lang } = await params;
  const languages = getAllLanguages();

  if (!languages.includes(lang)) {
    notFound();
  }

  const categories = getCommandsByLang(lang);
  const translations = getTranslationsByLang(lang);
  const pdfUrl = getPdfUrl();

  return (
    <>
      <StructuredData lang={lang} />
      <div className="min-h-screen">
        <Header
          title={translations.h1}
          subtitle={translations.h1_sub}
          downloadPdfText={translations.download_pdf}
          moreCheatsheetsText={translations.more_cheatsheets}
          pdfUrl={pdfUrl}
          currentLang={lang}
          languages={languages}
        />
        <PracticeCta lang={lang} />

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
