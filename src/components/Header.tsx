import { LanguageSelector } from './LanguageSelector';
import Image from 'next/image';

interface HeaderProps {
  title: string;
  subtitle: string;
  downloadPdfText: string;
  pdfUrl: string;
  currentLang: string;
  languages: string[];
}

export function Header({
  title,
  subtitle,
  downloadPdfText,
  pdfUrl,
  currentLang,
  languages,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop Layout */}
        <div className="hidden sm:flex items-center justify-between gap-4 py-3 sm:py-4">
          {/* Logo and Title Section */}
          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
            <a
              href="https://labex.io"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 hover:opacity-80 transition-opacity"
              aria-label="LabEx"
            >
              <Image
                src="https://cdn.jsdelivr.net/gh/labex-labs/files@master/images/labex-logo-dark.svg"
                alt="LabEx"
                width={120}
                height={32}
                className="h-6 sm:h-7 w-auto"
                priority
                unoptimized
              />
            </a>
            <div className="flex-1 min-w-0 border-l border-gray-200 pl-3 sm:pl-4">
              <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate tracking-tight">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5 leading-relaxed truncate">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Actions Section */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#2e7eee] text-white rounded-lg hover:bg-[#1e6ede] transition-colors text-xs sm:text-sm font-medium whitespace-nowrap shadow-sm hover:shadow-md"
            >
              {downloadPdfText}
            </a>
            <LanguageSelector currentLang={currentLang} languages={languages} />
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="sm:hidden">
          {/* First Row: Logo and Title */}
          <div className="flex items-center gap-3 py-3">
            <a
              href="https://labex.io"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 hover:opacity-80 transition-opacity"
              aria-label="LabEx"
            >
              <Image
                src="https://cdn.jsdelivr.net/gh/labex-labs/files@master/images/labex-logo-dark.svg"
                alt="LabEx"
                width={120}
                height={32}
                className="h-6 w-auto"
                priority
                unoptimized
              />
            </a>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold text-gray-900 truncate tracking-tight">
                {title}
              </h1>
            </div>
          </div>
          
          {/* Second Row: Subtitle */}
          <div className="pb-2">
            <p className="text-xs text-gray-600 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Third Row: Actions */}
          <div className="flex items-center gap-2 pb-3">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-4 py-2 bg-[#2e7eee] text-white rounded-lg hover:bg-[#1e6ede] transition-colors text-sm font-medium text-center shadow-sm hover:shadow-md"
            >
              {downloadPdfText}
            </a>
            <div className="flex-shrink-0">
              <LanguageSelector currentLang={currentLang} languages={languages} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

