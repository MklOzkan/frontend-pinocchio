'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { FiTag, FiPackage, FiGrid } from 'react-icons/fi';
import { LuCircleFadingPlus } from 'react-icons/lu';
import { CampaignResponse } from '@/types/campaign-types';

interface CampaignHighlightCardProps {
    campaign: CampaignResponse;
    onAddToCart?: () => void;
}

export default function CampaignHighlightCard({
    campaign,
    onAddToCart
}: CampaignHighlightCardProps) {
    const t = useTranslations('campaign');
    const isBundle = campaign.campaignType === 'BUNDLE';
    const isCategory = campaign.campaignType === 'CATEGORY';

    const formatPrice = (price: number) => `CHF ${price.toFixed(2)}`;

    // Get display price info
    const getDisplayPrice = () => {
        if (isBundle && campaign.bundleInfo) {
            return {
                original: campaign.bundleInfo.originalTotal,
                current: campaign.bundleInfo.bundlePrice,
                savings: campaign.bundleInfo.savings
            };
        }
        if (campaign.items.length > 0) {
            const item = campaign.items[0];
            return {
                original: item.originalPrice,
                current: item.campaignPrice,
                discountRate: item.discountRate
            };
        }
        return null;
    };

    const priceInfo = getDisplayPrice();
    const displayImage = campaign.imageUrl || (campaign.items.length > 0 ? campaign.items[0].productImage : null);

    const badgeConfig = isBundle
        ? { bg: 'bg-burnt-umber', icon: <FiPackage className="w-2.5 h-2.5" />, label: t('bundle') }
        : isCategory
            ? { bg: 'bg-orange-600', icon: <FiGrid className="w-2.5 h-2.5" />, label: t('category') }
            : { bg: 'bg-light-brown', icon: <FiTag className="w-2.5 h-2.5" />, label: t('campaignProducts') };

    return (
        <div className="relative max-w-180 min-h-20 md:min-h-30 h-full bg-white rounded-2xl border border-light-brown p-4 shadow-lg transition-shadow overflow-hidden">
            {/* Badge */}
            <div className="absolute top-2 left-2 z-10">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white ${badgeConfig.bg}`}>
                    {badgeConfig.icon}
                    {badgeConfig.label}
                </span>
            </div>

            <div className="flex justify-between space-y-2 py-1 lg:py-3">
                <div className="flex flex-col space-y-2 md:space-y-3 max-w-[65%] md:max-w-[60%]">
                    {/* Campaign Title */}
                    <h3 className="font-semibold md:font-bold text-black text-sm md:text-lg line-clamp-2 mt-4">
                        {campaign.title}
                    </h3>

                    {/* Items list for bundles */}
                    {isBundle && campaign.items.length > 1 && (
                        <p className="font-medium text-xs text-gray-700 line-clamp-2">
                            {campaign.items.map(item => item.productName).join(', ')}
                        </p>
                    )}

                    {/* Description for product/category campaigns */}
                    {!isBundle && campaign.description && (
                        <p className="font-medium text-xs text-gray-700 line-clamp-2">
                            {campaign.description}
                        </p>
                    )}

                    {/* Price Display */}
                    {priceInfo && (
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-gray-400 line-through">
                                {formatPrice(priceInfo.original)}
                            </span>
                            <span className="font-bold text-sm md:text-base text-light-brown">
                                {formatPrice(priceInfo.current)}
                            </span>
                            {'discountRate' in priceInfo && priceInfo.discountRate && (
                                <span className="bg-orange-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                                    -{priceInfo.discountRate}%
                                </span>
                            )}
                            {'savings' in priceInfo && priceInfo.savings && (
                                <span className="bg-green-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                                    -{formatPrice(priceInfo.savings)}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Right side: Image + Add button */}
                <div className="flex flex-col items-end gap-2">
                    {/* Campaign/Product Image */}
                    {displayImage && (
                        <div className="relative w-16 h-16 md:w-22 md:h-22 rounded-xl overflow-hidden bg-gray-100">
                            <Image
                                src={displayImage}
                                alt={campaign.title}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 64px, 88px"
                            />
                        </div>
                    )}

                    {/* Add to Cart */}
                    {onAddToCart && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart();
                            }}
                            className="p-1 hover:bg-gray-100 rounded-full"
                            title={t('addToCart')}
                        >
                            <LuCircleFadingPlus className="w-5 h-5 lg:w-6 lg:h-6 text-black hover:text-green-500" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
