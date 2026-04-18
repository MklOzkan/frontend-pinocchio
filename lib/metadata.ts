import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';

const BASE_URL = 'https://www.pinocchio-oberuzwil.ch';

const LOCALE_MAP: Record<string, string> = {
    de: 'de_CH',
    en: 'en_US',
    it: 'it_CH'
};

export type MetadataPage =
    | 'home'
    | 'menu'
    | 'gallery'
    | 'aboutUs'
    | 'contact'
    | 'orders'
    | 'reservation'
    | 'privacyPolicy';

export async function generatePageMetadata(
    locale: string,
    page: MetadataPage,
    path: string
): Promise<Metadata> {
    const t = await getTranslations({ locale, namespace: 'metadata' });

    const title = t(`${page}.title`);
    const description = t(`${page}.description`);
    const url = path === '/' ? `${BASE_URL}/${locale}` : `${BASE_URL}/${locale}${path}`;

    const alternates: Record<string, string> = {};
    for (const loc of routing.locales) {
        const lang = loc === 'de' ? 'de-CH' : loc === 'it' ? 'it-CH' : 'en';
        alternates[lang] = path === '/' ? `${BASE_URL}/${loc}` : `${BASE_URL}/${loc}${path}`;
    }
    alternates['x-default'] = path === '/' ? `${BASE_URL}/de` : `${BASE_URL}/de${path}`;

    return {
        title,
        description,
        alternates: {
            canonical: url,
            languages: alternates
        },
        openGraph: {
            title,
            description,
            url,
            siteName: 'Restaurant Pizzeria Pinocchio',
            locale: LOCALE_MAP[locale] || 'de_CH',
            type: 'website',
            images: [
                {
                    url: '/opengraph-image.png',
                    width: 1200,
                    height: 630,
                    alt: 'Restaurant Pizzeria Pinocchio'
                }
            ]
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: ['/opengraph-image.png']
        }
    };
}
