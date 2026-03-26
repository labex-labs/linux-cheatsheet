import { LanguageSelector } from './LanguageSelector';
import Image from 'next/image';

interface HeaderProps {
  title: string;
  subtitle: string;
  downloadPdfText: string;
  moreCheatsheetsText: string;
  pdfUrl: string;
  currentLang: string;
  languages: string[];
}

export function Header({
  title,
  subtitle,
  downloadPdfText,
  moreCheatsheetsText,
  pdfUrl,
  currentLang,
  languages,
}: HeaderProps) {
  return (
    <header className="bg-white backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-50 shadow-sm shadow-gray-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop Layout */}
        <div className="hidden sm:flex items-center gap-3 sm:gap-4 py-3 sm:py-4">
          <a
            href="https://labex.io"
            target="_blank"
            rel="noreferrer"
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
          <div className="flex-1 min-w-0 border-l border-gray-200/60 pl-3 sm:pl-4">
            <h1 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 truncate tracking-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-0.5 leading-relaxed truncate">
              {subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <a
              href="https://labex.io/cheatsheets"
              target="_blank"
              rel="noreferrer"
              className="px-3 sm:px-4 py-1.5 sm:py-2 text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-all text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              {moreCheatsheetsText}
            </a>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-[#2e7eee] to-[#1e6ede] text-white rounded-lg hover:from-[#1e6ede] hover:to-[#2e7eee] transition-all text-xs sm:text-sm font-medium whitespace-nowrap shadow-sm hover:shadow-md hover:shadow-blue-200/50"
            >
              {downloadPdfText}
            </a>
            <LanguageSelector currentLang={currentLang} languages={languages} />
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="sm:hidden py-3">
          <div className="flex justify-center mb-2">
            <a
              href="https://labex.io"
              target="_blank"
              rel="noreferrer"
              className="hover:opacity-80 transition-opacity"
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
          </div>
          <div className="flex justify-center mb-2">
            <div className="text-base font-semibold text-gray-900 tracking-tight text-center">
              {title}
            </div>
          </div>
          <div className="flex justify-center mb-2">
            <p className="text-xs text-gray-600 leading-relaxed text-center">
              {subtitle}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2">
            <a
              href="https://labex.io/cheatsheets"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-all text-xs font-medium whitespace-nowrap"
            >
              {moreCheatsheetsText}
            </a>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-gradient-to-r from-[#2e7eee] to-[#1e6ede] text-white rounded-lg hover:from-[#1e6ede] hover:to-[#2e7eee] transition-all text-xs font-medium whitespace-nowrap shadow-sm hover:shadow-md hover:shadow-blue-200/50"
            >
              {downloadPdfText}
            </a>
            <LanguageSelector currentLang={currentLang} languages={languages} />
          </div>
        </div>
      </div>
    </header>
  );
}
