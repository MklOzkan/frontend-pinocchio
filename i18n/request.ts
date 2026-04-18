import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
    // This typically corresponds to the `[locale]` segment
    let locale = await requestLocale;
    // Ensure that the incoming locale is valid
    if (
        !locale ||
        !routing.locales.includes(locale as (typeof routing.locales)[number])
    ) {
        locale = routing.defaultLocale;
    }

    return {
        locale,
        messages: (await import(`../messages/${locale}.json`)).default,
        // You can provide a static timezone, fetch a user setting,
        // read from `cookies()`, `headers()`, etc.
        timeZone: 'Europe/Berlin',
        // Provide a global now value for consistent relative time formatting
        now: new Date()
    };
});
