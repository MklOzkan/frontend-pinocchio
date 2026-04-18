'use client';

import { useCookie } from '@/contexts/CookieContext';
import { useTranslations } from 'next-intl';

export default function CookieBanner() {
    const { showBanner, acceptAll, acceptNecessary, openSettings } =
        useCookie();
    const t = useTranslations('cookies');

    if (!showBanner) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-gray-200 shadow-2xl p-4 sm:p-6 animate-in slide-in-from-bottom duration-300">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {t('banner.title')}
                        </h3>
                        <p className="text-sm text-gray-600">
                            {t('banner.description')}{' '}
                            <button
                                onClick={openSettings}
                                className="text-golden-brown hover:underline font-medium"
                            >
                                {t('banner.customize')}
                            </button>
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                        <button
                            onClick={acceptNecessary}
                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium cursor-pointer"
                        >
                            {t('banner.acceptNecessary')}
                        </button>
                        <button
                            onClick={acceptAll}
                            className="px-6 py-2 bg-golden-brown text-white rounded-lg hover:bg-golden-brown/60 transition-colors font-medium shadow-md cursor-pointer"
                        >
                            {t('banner.acceptAll')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
