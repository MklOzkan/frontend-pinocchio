'use client';

import { useState } from 'react';
import { useCookie } from '@/contexts/CookieContext';
import { useTranslations } from 'next-intl';
import { CookieConsent } from '@/types/cookie-types';
import { IoClose } from 'react-icons/io5';

export default function CookieSettings() {
    const { showSettings, closeSettings, updatePreferences, preferences } =
        useCookie();
    const t = useTranslations('cookies');

    const [consent, setConsent] = useState<CookieConsent>(
        preferences?.consent || {
            necessary: true,
            functional: false,
            analytics: false,
            marketing: false,
            timestamp: Date.now(),
            version: '1.0'
        }
    );

    if (!showSettings) return null;

    const handleSave = () => {
        updatePreferences({
            ...consent,
            timestamp: Date.now(),
            version: '1.0'
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between rounded-t-2xl">
                    <h2 className="text-2xl font-bold text-gray-900">
                        {t('settings.title')}
                    </h2>
                    <button
                        onClick={closeSettings}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <IoClose className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Necessary (Always ON) */}
                    <div className="flex items-start justify-between gap-4 pb-6 border-b">
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                                {t('settings.necessary.title')}
                            </h3>
                            <p className="text-sm text-gray-600">
                                {t('settings.necessary.description')}
                            </p>
                        </div>
                        <div className="flex-shrink-0">
                            <span className="inline-block px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm font-medium">
                                {t('settings.alwaysActive')}
                            </span>
                        </div>
                    </div>

                    {/* Functional */}
                    <div className="flex items-start justify-between gap-4 pb-6 border-b">
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                                {t('settings.functional.title')}
                            </h3>
                            <p className="text-sm text-gray-600">
                                {t('settings.functional.description')}
                            </p>
                        </div>
                        <label
                            className="relative inline-block w-12 h-6 flex-shrink-0 cursor-pointer"
                            title={t('settings.functional.title')}
                        >
                            <input
                                type="checkbox"
                                checked={consent.functional}
                                onChange={(e) =>
                                    setConsent({
                                        ...consent,
                                        functional: e.target.checked
                                    })
                                }
                                className="sr-only peer"
                                aria-label={t('settings.functional.title')}
                            />
                            <div className="w-full h-full bg-gray-300 peer-checked:bg-golden-brown rounded-full peer transition-colors"></div>
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-md"></div>
                        </label>
                    </div>

                    {/* Analytics */}
                    <div className="flex items-start justify-between gap-4 pb-6 border-b">
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                                {t('settings.analytics.title')}
                            </h3>
                            <p className="text-sm text-gray-600">
                                {t('settings.analytics.description')}
                            </p>
                        </div>
                        <label
                            className="relative inline-block w-12 h-6 flex-shrink-0 cursor-pointer"
                            title={t('settings.analytics.title')}
                        >
                            <input
                                type="checkbox"
                                checked={consent.analytics}
                                onChange={(e) =>
                                    setConsent({
                                        ...consent,
                                        analytics: e.target.checked
                                    })
                                }
                                className="sr-only peer"
                                aria-label={t('settings.analytics.title')}
                            />
                            <div className="w-full h-full bg-gray-300 peer-checked:bg-golden-brown rounded-full peer transition-colors"></div>
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-md"></div>
                        </label>
                    </div>

                    {/* Marketing */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                                {t('settings.marketing.title')}
                            </h3>
                            <p className="text-sm text-gray-600">
                                {t('settings.marketing.description')}
                            </p>
                        </div>
                        <label
                            className="relative inline-block w-12 h-6 flex-shrink-0 cursor-pointer"
                            title={t('settings.marketing.title')}
                        >
                            <input
                                type="checkbox"
                                checked={consent.marketing}
                                onChange={(e) =>
                                    setConsent({
                                        ...consent,
                                        marketing: e.target.checked
                                    })
                                }
                                className="sr-only peer"
                                aria-label={t('settings.marketing.title')}
                            />
                            <div className="w-full h-full bg-gray-300 peer-checked:bg-golden-brown rounded-full peer transition-colors"></div>
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-md"></div>
                        </label>
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex gap-3 rounded-b-2xl">
                    <button
                        onClick={closeSettings}
                        className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-white transition-colors font-medium"
                    >
                        {t('settings.cancel')}
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex-1 px-6 py-3 bg-golden-brown text-white rounded-lg hover:bg-golden-brown/90 transition-colors font-medium shadow-md"
                    >
                        {t('settings.save')}
                    </button>
                </div>
            </div>
        </div>
    );
}
