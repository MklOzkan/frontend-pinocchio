'use client';

import { useLocale } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { usePathname } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveLanguagePreferenceToCookie } from '@/utils/language-preferece-storages/language-cookie';
import ReactCountryFlag from 'react-country-flag';
import { Language } from '@/types/language-switcher';
import { useScreenSize } from '@/hooks/useScreenSize';
import { IoCheckmark } from 'react-icons/io5';

const languages: Language[] = [
    {
        code: 'en',
        name: 'English',
        flag: (
            <ReactCountryFlag
                countryCode="US"
                svg
                style={{ width: '1.5em', height: '1.5em' }}
            />
        )
    },
    {
        code: 'de',
        name: 'Deutsch',
        flag: (
            <ReactCountryFlag
                countryCode="DE"
                svg
                style={{ width: '1.5em', height: '1.5em' }}
            />
        )
    },
    {
        code: 'it',
        name: 'Italiano',
        flag: (
            <ReactCountryFlag
                countryCode="IT"
                svg
                style={{ width: '1.5em', height: '1.5em' }}
            />
        )
    }
];

interface MenuLanguageSwitcherProps {
    isOpen: boolean;
    toggleMenu: () => void;
}

export default function MenuLanguageSwitcher({
    isOpen,
    toggleMenu
}: MenuLanguageSwitcherProps) {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();
    const { isMobile } = useScreenSize({ mobile: 768 });

    const handleLanguageChange = (newLocale: string) => {
        if (newLocale === locale) return;

        // Save preference to cookie (accessible by middleware)
        saveLanguagePreferenceToCookie(newLocale);

        startTransition(() => {
            // Replace the locale in the current pathname
            const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`);
            router.push(newPathname);
            toggleMenu();
        });
    };

    return (
        <>
            <div
                className={`absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-200 ${
                    isOpen
                        ? 'opacity-100 translate-y-0 visible'
                        : 'opacity-0 -translate-y-2 invisible'
                }`}
            >
                {languages.map((language) => (
                    <button
                        key={language.code}
                        type="button"
                        onClick={() => handleLanguageChange(language.code)}
                        className={`w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                            locale === language.code
                                ? 'text-burnt-umber font-semibold bg-light-brown/5'
                                : 'text-gray-700'
                        }`}
                    >
                        <p>
                            {language.name}

                            <span className="ml-2 ">{`(${language.code.toUpperCase()})`}</span>
                        </p>

                        {locale === language.code && (
                            <IoCheckmark
                                size={18}
                                className="text-burnt-umber"
                            />
                        )}
                    </button>
                ))}
            </div>
        </>
    );
}
