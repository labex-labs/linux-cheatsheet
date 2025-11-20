import { Inter, JetBrains_Mono } from 'next/font/google';
import '../globals.css';
import { getAllLanguages } from '@/lib/data';
import { notFound } from 'next/navigation';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export async function generateStaticParams() {
  const languages = getAllLanguages();
  return languages.map((lang) => ({ lang }));
}

export default async function LangLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  const languages = getAllLanguages();

  if (!languages.includes(lang)) {
    notFound();
  }

  return (
    <html lang={lang} className="light">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
