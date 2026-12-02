'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { getTranslation, LangCode } from '@/lib/i18n';

interface LangCtx {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: string) => string;
}

const Ctx = createContext<LangCtx>({ lang: 'en', setLang: () => {}, t: (k) => k });

export function useLang() { return useContext(Ctx); }

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('safesphere_lang') as LangCode | null;
    if (stored) setLangState(stored);
    setMounted(true);
  }, []);

  const setLang = (l: LangCode) => {
    setLangState(l);
    localStorage.setItem('safesphere_lang', l);
  };

  const t = useCallback((key: string) => getTranslation(lang, key), [lang]);

  if (!mounted) return null;

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
