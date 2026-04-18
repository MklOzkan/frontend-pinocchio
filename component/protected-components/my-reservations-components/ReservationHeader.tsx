'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { Plus } from 'lucide-react';
import { TAB_CONFIG } from '@/data/reservation-data';

interface ReservationHeaderProps {
    onCreateNew?: () => void;
}

export default function ReservationHeader({
    onCreateNew
}: ReservationHeaderProps) {
    const pathname = usePathname();
    const t = useTranslations('myReservations');
    const locale = useLocale();

    const isActiveTab = (href: string) => {
        return pathname === href || pathname.startsWith(href + '/');
    };

    return (
        <div className="mb-4 sm:mb-6">
            {/* Header with Title and Create Button */}
            <div className="bg-light-brown rounded-t-lg px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
                <h1 className="text-base sm:text-xl font-semibold text-white">
                    {t('title')}
                </h1>
                <button
                    onClick={onCreateNew}
                    className="flex items-center gap-1 sm:gap-2 bg-white text-burnt-umber px-2 sm:px-4 py-1.5 sm:py-2 rounded-full hover:bg-gray-100 transition-colors font-medium text-xs sm:text-sm"
                >
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">
                        {t('newReservation')}
                    </span>
                </button>
            </div>

            {/* Tab Navigation - Scrollable on mobile */}
            <div className="bg-white border-b border-gray-200 px-2 sm:px-4 rounded-b-lg shadow-sm">
                <div className="flex gap-0 sm:gap-1">
                    {TAB_CONFIG.map((tab) => (
                        <Link
                            key={tab.key}
                            href={`/${locale}${tab.href}`}
                            className={`
                                px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0
                                border-b-2 -mb-[1px]
                                ${
                                    isActiveTab(`/${locale}${tab.href}`)
                                        ? 'text-burnt-umber border-burnt-umber'
                                        : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-gray-300'
                                }
                            `}
                        >
                            {t(tab.label)}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
