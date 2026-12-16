import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import i18n, { TFunction } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './en.ts';
import {
  AppLanguage,
  getStoredLanguage,
  setStoredLanguage,
} from './language.ts';
import { ru } from './ru.ts';

const initialLanguage = getStoredLanguage();

void i18n.use(initReactI18next).init({
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  resources: {
    en: {
      translation: en,
    },
    ru: {
      translation: ru,
    },
  },
});

const syncLocale = (language: AppLanguage): void => {
  dayjs.locale(language);

  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
  }
};

syncLocale(initialLanguage);

export const changeAppLanguage = (language: AppLanguage): void => {
  void i18n.changeLanguage(language);
  syncLocale(language);
  setStoredLanguage(language);
};

export { i18n };

export const t: TFunction = i18n.t.bind(i18n);
