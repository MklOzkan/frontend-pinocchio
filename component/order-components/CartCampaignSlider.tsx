'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { FiTag, FiPlus } from 'react-icons/fi';
import 'keen-slider/keen-slider.min.css';
import { useKeenSlider } from 'keen-slider/react';
import { CampaignResponse } from '@/types/campaign-types';

interface CartCampaignSliderProps {
    campaigns: CampaignResponse[];
    compact?: boolean; // true for mobile
    onAddToCart?: (campaign: CampaignResponse) => void;
}

export default function CartCampaignSlider({ campaigns, compact = false, onAddToCart }: CartCampaignSliderProps) {
    const t = useTranslations('campaign');

    const validCampaigns = useMemo(
        () => (Array.isArray(campaigns) ? campaigns : []),
        [campaigns]
    );

    const [sliderRef] = useKeenSlider({
        slides: {
            perView: compact ? 1.3 : 1.5,
            spacing: 8
        },
        mode: 'snap'
    });

    if (validCampaigns.length === 0) return null;

    const formatPrice = (price: number) => `CHF ${price.toFixed(2)}`;

    return (
        <div className="flex-shrink-0 border-t border-gray-100 bg-gray-50/50">
            {/* Header */}
            <div className="flex items-center gap-1.5 px-4 pt-2.5 pb-1">
                <FiTag className="w-3.5 h-3.5 text-light-brown" />
                <span className="text-xs font-semibold text-light-brown">
                    {t('campaignProducts')}
                </span>
            </div>

            {/* Slider */}
            <div ref={sliderRef} className="keen-slider px-4 pb-2.5">
                {validCampaigns.map((campaign) => {
                    const isBundle = campaign.campaignType === 'BUNDLE';
                    const displayImage = campaign.imageUrl || (campaign.items.length > 0 ? campaign.items[0].productImage : null);

                    // Get price info
                    let originalPrice = 0;
                    let currentPrice = 0;
                    let discountLabel = '';

                    if (isBundle && campaign.bundleInfo) {
                        originalPrice = campaign.bundleInfo.originalTotal;
                        currentPrice = campaign.bundleInfo.bundlePrice;
                        discountLabel = `-${formatPrice(campaign.bundleInfo.savings)}`;
                    } else if (campaign.items.length > 0) {
                        const item = campaign.items[0];
                        originalPrice = item.originalPrice;
                        currentPrice = item.campaignPrice;
                        if (item.discountRate) {
                            discountLabel = `-${item.discountRate}%`;
                        }
                    }

                    return (
                        <div key={campaign.id} className="keen-slider__slide">
                            <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${compact ? 'p-2' : 'p-2.5'}`}>
                                <div className="flex items-center gap-2">
                                    {/* Mini Image */}
                                    {displayImage && (
                                        <div className={`relative flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 ${compact ? 'w-10 h-10' : 'w-12 h-12'}`}>
                                            <Image
                                                src={displayImage}
                                                alt={campaign.title}
                                                fill
                                                className="object-cover"
                                                sizes={compact ? '40px' : '48px'}
                                            />
                                        </div>
                                    )}

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className={`font-semibold text-gray-900 truncate ${compact ? 'text-[11px]' : 'text-xs'}`}>
                                            {campaign.title}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            {originalPrice > currentPrice && (
                                                <span className="text-[10px] text-gray-400 line-through">
                                                    {formatPrice(originalPrice)}
                                                </span>
                                            )}
                                            <span className={`font-bold text-light-brown ${compact ? 'text-[11px]' : 'text-xs'}`}>
                                                {formatPrice(currentPrice)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Add button + Discount Badge */}
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        {discountLabel && (
                                            <span className={`bg-orange-500 text-white font-semibold rounded-full ${compact ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5'}`}>
                                                {discountLabel}
                                            </span>
                                        )}
                                        {onAddToCart && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onAddToCart(campaign);
                                                }}
                                                className="w-6 h-6 flex items-center justify-center rounded-full bg-light-brown text-white hover:bg-golden-brown transition-colors"
                                                title={t('addToCart')}
                                            >
                                                <FiPlus className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
