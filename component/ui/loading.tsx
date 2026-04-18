'use client';
import React from 'react';
import { useParams } from 'next/navigation';

const messages: Record<string, string> = {
    en: 'Loading, please wait...',
    tr: 'Yükleniyor, lütfen bekleyin...',
    de: 'Wird geladen, bitte warten...',
    fr: 'Chargement, veuillez patienter...'
};

export default function Loading() {
    const { locale } = useParams();
    const message = messages[locale as string] || messages['en'];

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
            <div className="flex flex-col items-center gap-4 p-8">
                {/* Modern Spinner */}
                <div className="relative w-12 h-12 sm:w-16 sm:h-16">
                    {/* Outer ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-burnt-umber/20"></div>
                    {/* Spinning arc */}
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-burnt-umber animate-spin"></div>
                    {/* Inner pulse dot */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 sm:w-3 sm:h-3 bg-light-brown rounded-full animate-pulse"></div>
                    </div>
                </div>

                {/* Loading text */}
                <span className="text-sm sm:text-base md:text-lg text-burnt-umber font-medium animate-pulse">
                    {message}
                </span>
            </div>
        </div>
    );
}
