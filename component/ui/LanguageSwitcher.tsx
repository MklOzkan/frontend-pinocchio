'use client';

import { useLocale } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { usePathname } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveLanguagePreferenceToCookie } from '@/utils/language-preferece-storages/language-cookie';
import ReactCountryFlag from 'react-country-flag';
import { Language } from '@/types/language-switcher';
import { useScreenSize } from '@/hooks/useScreenSize';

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

export default function LanguageSwitcher({
    text = 'min-w-9 h-9 lg:min-w-10 lg:h-10 hover:text-light-brown hover:border-light-brown hover:border-3 rounded-full border border-gray-300 flex items-center justify-center transition-colors text-gray-700 hover:font-bold transition-all duration-200 ease-in-out'
}: {
    w?: number;
    h?: number;
    wmd?: number;
    hmd?: number;
    bgColor?: string;
    borderColor?: string;
    text?: string;
}) {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();
    const [isOpen, setIsOpen] = useState(false);
    const { width, isMobile } = useScreenSize({ mobile: 768 });

    // const currentLanguage =
    //     languages.find((lang) => lang.code === locale) || languages[0];

    const handleLanguageChange = (newLocale: string) => {
        if (newLocale === locale) return;

        // Save preference to cookie (accessible by middleware)
        saveLanguagePreferenceToCookie(newLocale);

        startTransition(() => {
            // Replace the locale in the current pathname
            const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`);
            router.push(newPathname);
            setIsOpen(false);
        });
    };

    const handleMouseEnter = () => {
        setIsOpen(true);
    };

    const handleMouseLeave = () => {
        setIsOpen(false);
    };

    const handleClick = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div
            className="relative inline-block text-left"
            {...(width! > 768
                ? {
                      onMouseEnter: handleMouseEnter,
                      onMouseLeave: handleMouseLeave
                  }
                : { onClick: handleClick })}
        >
            <div>
                <button
                    type="button"
                    title="Change Language"
                    className={text}
                    disabled={isPending}
                    suppressHydrationWarning={true}
                >
                    <span className="text-sm md:text-md">
                        {languages
                            .find((lang) => lang.code === locale)
                            ?.code.toUpperCase()}
                    </span>
                </button>
            </div>

            {isOpen && (
                <>
                    {!isMobile && <div className="absolute h-10 w-56" />}
                    <div className="origin-top-right absolute -right-30 600:right-0 top-[calc(100%+10px)] w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-200">
                        <div className="py-1" role="menu">
                            {languages.map((language) => (
                                <button
                                    type="button"
                                    key={language.code}
                                    onClick={() =>
                                        handleLanguageChange(language.code)
                                    }
                                    className={`${
                                        language.code === locale
                                            ? 'bg-gray-100 text-gray-900'
                                            : 'text-gray-700'
                                    } group flex items-center px-4 py-2 text-sm w-full text-left hover:bg-gray-100 hover:text-gray-900`}
                                    role="menuitem"
                                    disabled={isPending}
                                >
                                    <span className="mr-3">
                                        {language.code.toUpperCase()}
                                    </span>
                                    {language.name}
                                    {language.code === locale && (
                                        <svg
                                            className="ml-auto h-4 w-4 text-indigo-600"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
