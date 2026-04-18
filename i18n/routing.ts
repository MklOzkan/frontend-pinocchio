import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
    // A list of all locales that are supported
    locales: ['en', 'it', 'de'],

    // Used when no locale matches
    defaultLocale: 'de',

    // Disable automatic locale detection
    localeDetection: false
});
