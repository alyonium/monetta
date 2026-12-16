export const LANGUAGE_STORAGE_KEY = 'monetta.language';

export type AppLanguage = 'en' | 'ru';

export const isAppLanguage = (value: string | null): value is AppLanguage =>
  value === 'en' || value === 'ru';

export const getStoredLanguage = (): AppLanguage => {
  if (typeof localStorage === 'undefined') {
    return 'en';
  }

  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);

  return isAppLanguage(stored) ? stored : 'en';
};

export const setStoredLanguage = (language: AppLanguage): void => {
  if (typeof localStorage === 'undefined') {
    return;
  }

  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
};
