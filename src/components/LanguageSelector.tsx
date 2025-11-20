'use client';

import { usePathname } from 'next/navigation';

interface LanguageSelectorProps {
  currentLang: string;
  languages: string[];
}

const languageNames: Record<string, string> = {
  en: 'English',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  ru: 'Русский',
  es: 'Español',
  fr: 'Français',
  pt: 'Português',
  de: 'Deutsch',
};

const languageFlags: Record<string, string> = {
  en: '🇺🇸',
  zh: '🇨🇳',
  ja: '🇯🇵',
  ko: '🇰🇷',
  ru: '🇷🇺',
  es: '🇪🇸',
  fr: '🇫🇷',
  pt: '🇵🇹',
  de: '🇩🇪',
};

export function LanguageSelector({ currentLang, languages }: LanguageSelectorProps) {
  const pathname = usePathname();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    
    if (typeof window !== 'undefined') {
      let newPath = '';
      
      if (pathname.startsWith('/')) {
        const pathSegments = pathname.split('/').filter(Boolean);
        if (pathSegments.length > 0 && languages.includes(pathSegments[0])) {
          pathSegments[0] = newLang;
          newPath = '/' + pathSegments.join('/');
        } else {
          newPath = newLang === 'en' ? '/' : `/${newLang}`;
        }
      } else {
        newPath = newLang === 'en' ? '/' : `/${newLang}`;
      }
      
      window.location.href = newPath;
    }
  };

  return (
    <div className="relative">
      <select
        className="appearance-none bg-white/90 backdrop-blur-sm border border-gray-300/60 rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 pr-7 sm:pr-8 text-xs sm:text-sm text-gray-900 cursor-pointer hover:border-[#2e7eee]/60 focus:border-[#2e7eee] focus:outline-none focus:ring-2 focus:ring-[#2e7eee]/20 transition-all shadow-sm hover:shadow"
        value={currentLang}
        onChange={handleLanguageChange}
      >
        {languages.map((l) => (
          <option key={l} value={l}>
            {languageFlags[l] || ''} {languageNames[l] || l.toUpperCase()}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 sm:px-2">
        <svg
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>
  );
}
