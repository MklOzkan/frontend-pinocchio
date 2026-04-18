import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';

const BASE_URL = 'https://www.pinocchio-oberuzwil.ch';

const publicPaths = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/menu', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/orders', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/gallery', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/about-us', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/contact', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/service/reservation', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' as const }
];

export default function sitemap(): MetadataRoute.Sitemap {
    const entries: MetadataRoute.Sitemap = [];

    for (const { path, priority, changeFrequency } of publicPaths) {
        for (const locale of routing.locales) {
            const url =
                path === '/'
                    ? `${BASE_URL}/${locale}`
                    : `${BASE_URL}/${locale}${path}`;

            const languages: Record<string, string> = {};
            for (const loc of routing.locales) {
                const lang = loc === 'de' ? 'de-CH' : loc === 'it' ? 'it-CH' : 'en';
                languages[lang] =
                    path === '/'
                        ? `${BASE_URL}/${loc}`
                        : `${BASE_URL}/${loc}${path}`;
            }

            entries.push({
                url,
                lastModified: new Date(),
                changeFrequency,
                priority,
                alternates: { languages }
            });
        }
    }

    return entries;
}
