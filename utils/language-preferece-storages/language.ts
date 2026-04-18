'use client';

const LANGUAGE_STORAGE_KEY = 'preferred-language';

export const saveLanguagePreference = (locale: string) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, locale);
    }
};

export const getLanguagePreference = (): string | null => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem(LANGUAGE_STORAGE_KEY);
    }
    return null;
};

export const clearLanguagePreference = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    }
};
