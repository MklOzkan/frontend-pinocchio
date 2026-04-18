'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { IoClose } from 'react-icons/io5';
import { FiTag, FiPackage, FiGrid, FiShoppingCart } from 'react-icons/fi';
import { CampaignResponse } from '@/types/campaign-types';
import { motion, AnimatePresence } from 'framer-motion';

interface CampaignPopupProps {
    campaigns: CampaignResponse[];
    onClose: () => void;
    onAddToCart?: (campaign: CampaignResponse) => void;
    isAddingToBasket?: boolean;
}

export default function CampaignPopup({ campaigns, onClose, onAddToCart, isAddingToBasket }: CampaignPopupProps) {
    const t = useTranslations('campaign');

    if (!campaigns || campaigns.length === 0) return null;

    const formatPrice = (price: number) => `CHF ${price.toFixed(2)}`;

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('de-CH', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4"
                onClick={onClose}
            >
                {/* Backdrop */}
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="relative w-full h-full md:w-[520px] md:max-h-[80vh] md:h-auto bg-white md:rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-light-brown/5 to-transparent flex-shrink-0">
                        <div className="flex items-center gap-2">
                            <FiTag className="w-5 h-5 text-light-brown" />
                            <h2 className="text-lg font-bold text-gray-900">
                                {t('popupTitle')}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                            aria-label={t('popupClose')}
                        >
                            <IoClose className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    {/* Content - Scrollable */}
                    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                        {campaigns.map((campaign) => (
                            <CampaignCard
                                key={campaign.id}
                                campaign={campaign}
                                formatPrice={formatPrice}
                                formatDate={formatDate}
                                t={t}
                                onAddToCart={onAddToCart ? () => onAddToCart(campaign) : undefined}
                                isAddingToBasket={isAddingToBasket}
                            />
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="px-5 py-3 border-t border-gray-100 flex-shrink-0">
                        <button
                            onClick={onClose}
                            className="w-full py-2.5 bg-light-brown text-white rounded-xl font-medium hover:bg-golden-brown transition-colors text-sm"
                        >
                            {t('popupClose')}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

function CampaignCard({
    campaign,
    formatPrice,
    formatDate,
    t,
    onAddToCart,
    isAddingToBasket
}: {
    campaign: CampaignResponse;
    formatPrice: (price: number) => string;
    formatDate: (dateStr: string) => string;
    t: (key: string) => string;
    onAddToCart?: () => void;
    isAddingToBasket?: boolean;
}) {
    const isBundle = campaign.campaignType === 'BUNDLE';
    const isCategory = campaign.campaignType === 'CATEGORY';

    const badgeConfig = isBundle
        ? { bg: 'bg-burnt-umber', icon: <FiPackage className="w-3 h-3" />, label: t('bundle') }
        : isCategory
            ? { bg: 'bg-orange-600', icon: <FiGrid className="w-3 h-3" />, label: t('category') }
            : { bg: 'bg-light-brown', icon: <FiTag className="w-3 h-3" />, label: t('product') };

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-light-brown/50 transition-colors">
            {/* Campaign Image */}
            {campaign.imageUrl && (
                <div className="relative w-full h-36 sm:h-44 bg-gray-100">
                    <Image
                        src={campaign.imageUrl}
                        alt={campaign.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 520px"
                    />
                    {/* Badge */}
                    <div className="absolute top-3 left-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-white ${badgeConfig.bg}`}>
                            {badgeConfig.icon}
                            {badgeConfig.label}
                        </span>
                    </div>
                </div>
            )}

            {/* Campaign Info */}
            <div className="p-4 space-y-3">
                <div>
                    <h3 className="font-bold text-gray-900 text-base">
                        {campaign.title}
                    </h3>
                    {campaign.description && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {campaign.description}
                        </p>
                    )}
                </div>

                {/* Items List */}
                {campaign.items.length > 0 && (
                    <div className="space-y-2">
                        {campaign.items.map((item, index) => (
                            <div key={index} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                    {item.productImage && (
                                        <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                            <Image
                                                src={item.productImage}
                                                alt={item.productName}
                                                fill
                                                className="object-cover"
                                                sizes="32px"
                                            />
                                        </div>
                                    )}
                                    <span className="text-sm text-gray-700 truncate">
                                        {item.productName}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                    {item.campaignPrice < item.originalPrice && (
                                        <span className="text-xs text-gray-400 line-through">
                                            {formatPrice(item.originalPrice)}
                                        </span>
                                    )}
                                    <span className="text-sm font-semibold text-light-brown">
                                        {formatPrice(item.campaignPrice)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Bundle Pricing */}
                {isBundle && campaign.bundleInfo && (
                    <div className="bg-green-50 rounded-lg p-3 flex items-center justify-between">
                        <div>
                            <span className="text-xs text-gray-500 line-through block">
                                {formatPrice(campaign.bundleInfo.originalTotal)}
                            </span>
                            <span className="text-lg font-bold text-green-700">
                                {formatPrice(campaign.bundleInfo.bundlePrice)}
                            </span>
                        </div>
                        <span className="bg-green-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                            {t('savings')} {formatPrice(campaign.bundleInfo.savings)}
                        </span>
                    </div>
                )}

                {/* Product/Category Discount Info */}
                {!isBundle && campaign.items.length > 0 && campaign.items[0].discountRate && (
                    <div className="bg-orange-50 rounded-lg p-3 flex items-center justify-between">
                        <div>
                            <span className="text-xs text-gray-500 line-through block">
                                {formatPrice(campaign.items[0].originalPrice)}
                            </span>
                            <span className="text-lg font-bold text-orange-700">
                                {formatPrice(campaign.items[0].campaignPrice)}
                            </span>
                        </div>
                        <span className="bg-orange-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                            {campaign.items[0].discountRate}% {t('off')}
                        </span>
                    </div>
                )}

                {/* Add to Cart + Valid Until */}
                <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400">
                        {t('validUntil')} {formatDate(campaign.endDate)}
                    </p>
                    {onAddToCart && (
                        <button
                            onClick={onAddToCart}
                            disabled={isAddingToBasket}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-light-brown text-white text-xs font-semibold rounded-full hover:bg-golden-brown transition-colors disabled:opacity-50"
                        >
                            <FiShoppingCart className="w-3.5 h-3.5" />
                            {t('addToCart')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
