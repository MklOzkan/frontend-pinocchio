'use client';

import { useLocale } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { usePathname } from 'next/navigation';
import { useTransition } from 'react';
import { saveLanguagePreferenceToCookie } from '@/utils/language-preferece-storages/language-cookie';

export function useLanguageSwitcher() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();

    const switchLanguage = (newLocale: string) => {
        if (newLocale === locale) return;

        // Save preference to cookie (accessible by middleware)
        saveLanguagePreferenceToCookie(newLocale);

        startTransition(() => {
            const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`);
            router.push(newPathname);
        });
    };

    return {
        currentLocale: locale,
        switchLanguage,
        isPending
    };
}
