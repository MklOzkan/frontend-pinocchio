'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';

interface RestaurantMapProps {
    className?: string;
}

export default function RestaurantMap({ className = '' }: RestaurantMapProps) {
    const t = useTranslations();
    const { info, hasInfo } = useRestaurantInfo();

    const handleGetDirections = () => {
        const address = `${info.street} ${info.streetNo}, ${info.postalCode} ${info.city}, ${info.country}`;
        const encodedAddress = encodeURIComponent(address);
        window.open(
            `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
            '_blank'
        );
    };

    if (!hasInfo) {
        return (
            <div className={`overflow-hidden ${className}`}>
                <div className="bg-white border-1 border-burnt-umber rounded-xl p-6 text-center text-gray-500">
                    <p className="text-sm italic">Standortinformationen werden bald verfügbar sein.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={` overflow-hidden ${className}`}>
            {/* Map Embed - Interactive like in DesktopLocationSidebar */}
            {info.googleMapsEmbedUrl && (
                <div className="border-1 border-burnt-umber rounded-xl h-125 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative mb-20">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#8B4513]/10 to-[#A0522D]/10"></div>
                    <div className="relative w-full h-full rounded-xl text-center">
                        <iframe
                            src={info.googleMapsEmbedUrl}
                            width="100%"
                            height="100%"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Restaurant Location"
                            className="border-none rounded-xl"
                        />
                    </div>
                </div>
            )}

            {/* Restaurant Information */}
            <div className="bg-white border-1 border-burnt-umber rounded-xl p-6 space-y-4">
                <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 mt-1">
                        <div className="w-3 h-3 bg-[#8B4513] rounded-full shadow-sm"></div>
                    </div>
                    <div>
                        {info.restaurantName && (
                            <h3 className="font-bold text-gray-900 text-lg mb-1">
                                {info.restaurantName}
                            </h3>
                        )}
                        <p className="text-gray-600 text-base">
                            {`${info.street} ${info.streetNo}, ${info.postalCode} ${info.city}, ${info.country}`}
                        </p>
                    </div>
                </div>

                {info.phone && (
                    <div className="flex items-center space-x-3 text-base text-gray-600 bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center space-x-2">
                            <svg
                                className="w-5 h-5 text-[#8B4513]"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                />
                            </svg>
                            <span className="font-medium">
                                Tel: {info.phone}
                            </span>
                        </div>
                    </div>
                )}

                {/* Get Directions Button */}
                <button
                    onClick={handleGetDirections}
                    className="w-full bg-[#8B4513] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#7A3A0F] focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:ring-offset-2 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3"
                        />
                    </svg>
                    <span>{t('storeDirections')}</span>
                </button>
            </div>
        </div>
    );
}
