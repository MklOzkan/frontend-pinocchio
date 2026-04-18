import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/en/service/dashboard/',
                '/de/service/dashboard/',
                '/it/service/dashboard/',
                '/en/login/',
                '/de/login/',
                '/it/login/',
                '/en/register/',
                '/de/register/',
                '/it/register/',
                '/en/verify-email/',
                '/de/verify-email/',
                '/it/verify-email/',
                '/api/'
            ]
        },
        sitemap: 'https://www.pinocchio-oberuzwil.ch/sitemap.xml'
    };
}
