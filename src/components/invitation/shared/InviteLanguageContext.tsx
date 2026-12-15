'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type InviteLanguage = 'en' | 'hi';

const STORAGE_KEY = 'aahvaaan_invite_lang';

interface InviteLanguageContextValue {
  lang: InviteLanguage;
  setLang: (next: InviteLanguage) => void;
  toggleLang: () => void;
}

const InviteLanguageContext = createContext<InviteLanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
});

export function InviteLanguageProvider({
  children,
  persist = true,
}: {
  children: React.ReactNode;
  persist?: boolean;
}) {
  const [lang, setLangState] = useState<InviteLanguage>('en');

  useEffect(() => {
    if (!persist || typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'hi') {
        setLangState(saved);
      }
    } catch {
      // localStorage may be blocked in strict private windows
    }
  }, [persist]);

  const setLang = useCallback(
    (next: InviteLanguage) => {
      setLangState(next);
      if (!persist || typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
    },
    [persist]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'hi' : 'en');
  }, [lang, setLang]);

  return (
    <InviteLanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </InviteLanguageContext.Provider>
  );
}

export function useInviteLanguage() {
  return useContext(InviteLanguageContext);
}
