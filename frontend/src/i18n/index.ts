import { useState, useCallback, createContext, useContext } from 'react';
import translations, { type Language, type TranslationKeys } from './translations';

interface I18nContextType {
  language: Language;
  t: TranslationKeys;
  setLanguage: (lang: Language) => void;
}

export const I18nContext = createContext<I18nContextType>({
  language: 'en',
  t: translations.en,
  setLanguage: () => {},
});

export function useI18n() {
  return useContext(I18nContext);
}

export function useI18nProvider() {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('vsp_language');
    return (saved as Language) || 'en';
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('vsp_language', lang);
    document.documentElement.lang = lang;
  }, []);

  const t = translations[language];

  return { language, t, setLanguage };
}
