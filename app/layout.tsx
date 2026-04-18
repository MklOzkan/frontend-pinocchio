import type { Metadata } from 'next';
import { Jost } from 'next/font/google';
import '@/styles/globals.scss';
import React from 'react';
import { headers } from 'next/headers';
import { SpeedInsights } from '@vercel/speed-insights/next';


const jost = Jost({
    variable: '--font-jost',
    subsets: ['latin'],
    weight: ['300', '400', '500', '600', '700']
});

export const metadata: Metadata = {
    metadataBase: new URL('https://www.pinocchio-oberuzwil.ch'),
    title: {
        template: '%s',
        default: 'Restaurant Pizzeria Pinocchio | Oberuzwil'
    },
    description:
        'Restaurant Pizzeria Pinocchio in Oberuzwil – Authentische italienische Küche, frische Pizza und Pasta.',
    icons: {
        icon: '/icon.png',
        apple: '/apple-icon.png'
    }
};

export default async function RootLayout({
    children
}: {
    children: React.ReactNode;
}) {
    const headersList = await headers();
    const pathname = headersList.get('x-next-intl-locale') || '';
    const locale = pathname.split('-')[0] || 'en';

    return (
        <html lang={locale}>
            <body
                cz-shortcut-listen="true"
                className={`${jost.variable} antialiased`}
            >
                {children}
                <SpeedInsights />
            </body>
        </html>
    );
}
