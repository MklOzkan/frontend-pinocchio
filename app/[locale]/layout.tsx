import '@/styles/globals.scss';
import { Providers } from './providers';
import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { LanguagePreferenceMigration } from '@/component/ui/LanguagePreferenceMigration';
import { LoadingProvider } from '@/contexts/LoadingContext';
import { NavigationLoader } from '@/component/ui/NavigationLoader';
import { RestaurantJsonLd } from '@/component/seo/JsonLd';
import { generatePageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';

type Props = Readonly<{
    children: React.ReactNode;
    params: Promise<{
        locale: string;
    }>;
}>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    return generatePageMetadata(locale, 'home', '/');
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;
    let messages;
    try {
        messages = (await import(`@/messages/${locale}.json`)).default;
    } catch {
        messages = (await import(`@/messages/de.json`)).default;
    }
    return (
        <NextIntlClientProvider locale={locale} messages={messages}>
            <LanguagePreferenceMigration />
            <LoadingProvider>
                <NavigationLoader />
                <Providers>
                    <RestaurantJsonLd />
                    {children}
                </Providers>
            </LoadingProvider>
        </NextIntlClientProvider>
    );
}
