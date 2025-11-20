import '../globals.css';
import { getAllLanguages } from '@/lib/data';
import { notFound } from 'next/navigation';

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

  return children;
}
