'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const SUPPORTED_LANGUAGES = ['en', 'zh', 'ja', 'ko', 'ru', 'es', 'fr', 'pt', 'de'];

export function HtmlLangSetter() {
  const pathname = usePathname();

  useEffect(() => {
    const htmlElement = document.documentElement;
    const pathSegments = pathname.split('/').filter(Boolean);
    
    if (pathSegments.length > 0 && SUPPORTED_LANGUAGES.includes(pathSegments[0])) {
      htmlElement.lang = pathSegments[0];
    } else {
      htmlElement.lang = 'en';
    }
  }, [pathname]);

  return null;
}

