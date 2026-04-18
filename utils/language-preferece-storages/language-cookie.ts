'use client';

const LANGUAGE_STORAGE_KEY = 'preferred-language';

export const saveLanguagePreferenceToCookie = (locale: string) => {
    if (typeof window !== 'undefined') {
        // Set cookie with 1 year expiry
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        document.cookie = `${LANGUAGE_STORAGE_KEY}=${locale}; path=/; expires=${expiryDate.toUTCString()}; SameSite=Lax`;

        // Also save to localStorage for backward compatibility
        localStorage.setItem(LANGUAGE_STORAGE_KEY, locale);
    }
};

export const getLanguagePreferenceFromCookie = (): string | null => {
    if (typeof window !== 'undefined') {
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === LANGUAGE_STORAGE_KEY) {
                return value;
            }
        }
        // Fallback to localStorage
        return localStorage.getItem(LANGUAGE_STORAGE_KEY);
    }
    return null;
};

export const clearLanguagePreferenceFromCookie = () => {
    if (typeof window !== 'undefined') {
        document.cookie = `${LANGUAGE_STORAGE_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax`;
        localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    }
};
