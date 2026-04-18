'use client';

import { dashboardLinks } from '@/data/dahboard-links';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function DesktopMenu() {
    const t = useTranslations('');
    const { height, width } = useScreenSize();
    const locale = useLocale();
    const { data: session, status } = useRequireAuth();
    const pathname = usePathname();
    const segments = pathname.split('/').filter(Boolean); // Remove empty strings
    const pathWithoutLocale =
        segments.length > 1 ? '/' + segments.slice(1).join('/') : '/';

    const isTablet = width >= 768 && height < 900;

    const isActive = (linkHref: string) => {
        if (linkHref === '/service/dashboard/user-dashboard/my-orders') {
            return pathWithoutLocale.startsWith(
                '/service/dashboard/user-dashboard/my-orders'
            );
        }
        return pathWithoutLocale === linkHref;
    };

    return (
        <aside
            className={`sm:w-70 lg:w-100 bg-white rounded-xl shadow p-6 flex justify-center overflow-y-auto`}
        >
            <nav
                className={`mx-auto flex  ${isTablet ? 'max-h-[calc(100vh-360px)]' : ''}`}
            >
                <ul
                    className={`flex flex-col gap-5 ${isTablet ? '800:gap-3' : '800:gap-8'}`}
                >
                    {dashboardLinks.map((link) => (
                        <li key={link.href} className="flex w-full">
                            <Link
                                href={link.href}
                                className={`sm:w-50 lg:w-80 py-2 px-4 rounded-full text-center font-semibold transition ${
                                    isActive(link.href)
                                        ? 'bg-light-brown text-white'
                                        : 'bg-white text-burnt-umber border border-burnt-umber hover:bg-light-brown hover:text-white'
                                }`}
                            >
                                {t(`userMenu.${link.label}`)}{' '}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
}
