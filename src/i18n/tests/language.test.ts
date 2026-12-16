import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stubLocalStorage } from '@/helpers/tests/stubLocalStorage.ts';
import {
  getStoredLanguage,
  LANGUAGE_STORAGE_KEY,
  setStoredLanguage,
} from '@/i18n/language.ts';

describe('language storage', () => {
  beforeEach(() => {
    stubLocalStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defaults to English when nothing is stored', () => {
    expect(getStoredLanguage()).toBe('en');
  });

  it('ignores an unknown stored value', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');

    expect(getStoredLanguage()).toBe('en');
  });

  it('reads a stored Russian preference', () => {
    setStoredLanguage('ru');

    expect(getStoredLanguage()).toBe('ru');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ru');
  });
});
