'use client';

import { useEffect } from 'react';
import { saveLanguagePreferenceToCookie } from '@/utils/language-preferece-storages/language-cookie';

/**
 * This component migrates the language preference from localStorage to cookie
 * on client mount. This ensures backward compatibility.
 */
export function LanguagePreferenceMigration() {
    useEffect(() => {
        // Check if there's a preference in localStorage but not in cookie
        const localStorageLocale = localStorage.getItem('preferred-language');

        if (localStorageLocale) {
            // Check if cookie exists
            const cookieExists = document.cookie
                .split(';')
                .some((cookie) =>
                    cookie.trim().startsWith('preferred-language=')
                );

            if (!cookieExists) {
                // Migrate to cookie
                saveLanguagePreferenceToCookie(localStorageLocale);
            }
        }
    }, []);

    return null;
}
