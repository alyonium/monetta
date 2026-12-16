import dayjs from 'dayjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubLocalStorage } from '@/helpers/tests/stubLocalStorage.ts';
import { changeAppLanguage, t } from '@/i18n/index.ts';
import { LANGUAGE_STORAGE_KEY } from '@/i18n/language.ts';

describe('i18n', () => {
  beforeEach(() => {
    stubLocalStorage();
  });

  afterEach(() => {
    changeAppLanguage('en');
    vi.unstubAllGlobals();
  });

  it('returns the English string for a known key', () => {
    expect(t('app.name')).toBe('Monetta');
  });

  it('interpolates {{name}}', () => {
    expect(t('app.hello', { name: 'Cash' })).toBe('Hello, Cash');
  });

  it('returns the key when the translation is missing', () => {
    // @ts-expect-error unknown keys are rejected at compile time
    expect(t('missing.key')).toBe('missing.key');
  });

  it('switches to Russian and stores the choice', () => {
    changeAppLanguage('ru');

    expect(t('settings.language')).toBe('Язык');
    expect(t('settings.languages.ru')).toBe('Русский');
    expect(t('app.hello', { name: 'Аня' })).toBe('Привет, Аня');
    expect(dayjs('2026-01-15').format('D MMM YYYY')).toBe('15 янв. 2026');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ru');

    changeAppLanguage('en');

    expect(t('settings.language')).toBe('Language');
    expect(dayjs('2026-01-15').format('D MMM YYYY')).toBe('15 Jan 2026');
  });
});
