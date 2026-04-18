'use client';

import React from 'react';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { IoPerson } from 'react-icons/io5';
import { usePathname } from 'next/navigation';
import { useAppAuth } from '@/hooks/useAppAuth';

export const LoginHeader = () => {
    const router = useRouter();
    const locale = useLocale();
    const t = useTranslations();
    const { customerId, isAuthenticated } = useAppAuth();
    const currentUrl = usePathname();
    const isGreetingPage = currentUrl === `/${locale}/`;
    const segments = currentUrl.split('/').filter(Boolean); // Remove empty strings
    const pathWithoutLocale =
        segments.length > 1 ? '/' + segments.slice(1).join('/') : '/';
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
        e.preventDefault();
        if (isAuthenticated && customerId) {
            // If the user is already logged in, redirect to the home page
            router.push(`/${locale}/`);
            return;
        }
        router.push(`/${locale}/login?redirect=${pathWithoutLocale}`);
    };
    return (
        <button
            type="button"
            title={t('login')}
            onClick={handleClick}
            className="relative min-w-9 h-9 lg:min-w-10 lg:h-10 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:border-burnt-umber hover:border-3 transition-all ease-in-out duration-200 transition-colors text-gray-600 hover:text-burnt-umber"
        >
            {''}
            <IoPerson size={25} />
        </button>
    );
};
