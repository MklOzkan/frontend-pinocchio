'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { ProductResponseForUser } from '@/types/category-product-types';
import 'keen-slider/keen-slider.min.css';
import { useKeenSlider } from 'keen-slider/react';
import HighLightCard from './HighLightCard';
import CampaignHighlightCard from './CampaignHighlightCard';
import { useTranslations } from 'next-intl';
import { useScreenSize } from '@/hooks/useScreenSize';
import { IoChevronForward, IoChevronBack } from 'react-icons/io5';
import { CampaignResponse } from '@/types/campaign-types';
import { useCampaignContext } from '@/contexts/CampaignContext';

interface HighLightsSectionProps {
    products: ProductResponseForUser[] | undefined;
    hasFavorites?: boolean;
    handleSelectProduct: (product: ProductResponseForUser) => void;
    campaigns?: CampaignResponse[];
}

export default function HighLightsSection({
    products,
    hasFavorites,
    handleSelectProduct,
    campaigns
}: HighLightsSectionProps) {
    const t = useTranslations('ordersPage.highLightSection');
    const { addCampaignToBasket } = useCampaignContext();
    const { isMobile } = useScreenSize({ mobile: 768 });
    const [currentPerView, setCurrentPerView] = useState(1);
    const [spacing, setSpacing] = useState(16);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(true);

    const items = useMemo(
        () => (Array.isArray(products) ? products : []),
        [products]
    );

    const campaignItems = useMemo(
        () => (Array.isArray(campaigns) ? campaigns : []),
        [campaigns]
    );

    const itemCount = items.length + campaignItems.length;

    // Slider ayarlarını ürün sayısına göre dinamik hesapla
    useEffect(() => {
        if (itemCount === 0) return;

        if (isMobile) {
            // Mobile: 1-2 ürün varsa tam göster, fazlaysa kaydırmalı
            if (itemCount === 1) {
                setCurrentPerView(1);
                setSpacing(0);
            } else if (itemCount === 2) {
                setCurrentPerView(1.8);
                setSpacing(12);
            } else {
                setCurrentPerView(1.2);
                setSpacing(12);
            }
        } else {
            // Desktop: Daha fazla ürün göster
            if (itemCount === 1) {
                setCurrentPerView(1);
                setSpacing(0);
            } else if (itemCount === 2) {
                setCurrentPerView(2);
                setSpacing(16);
            } else {
                setCurrentPerView(1.2);
                setSpacing(16);
            }
        }
    }, [itemCount, isMobile]);

    const updateScrollState = (slider: any) => {
        const track = slider.track;
        const details = slider.track.details;
        if (!details) return;

        setCurrentSlide(details.rel);
        setCanScrollPrev(details.rel > 0);
        setCanScrollNext(details.rel < details.maxIdx);
    };

    const [sliderRef, instanceRef] = useKeenSlider({
        slides: {
            perView: currentPerView,
            spacing
        },
        breakpoints: {
            '(min-width: 640px)': {
                slides: {
                    perView: itemCount === 1 ? 1 : itemCount === 2 ? 2 : 1.5,
                    spacing: 16
                }
            },
            '(min-width: 1024px)': {
                slides: {
                    perView: itemCount === 1 ? 1 : itemCount === 2 ? 2 : 2.2,
                    spacing: 16
                }
            },
            '(min-width: 1400px)': {
                slides: {
                    perView: itemCount === 1 ? 1 : itemCount === 2 ? 2 : 2.5,
                    spacing: 16
                }
            },
            '(min-width: 1800px)': {
                slides: {
                    perView: itemCount === 1 ? 1 : itemCount === 2 ? 2 : 3.5,
                    spacing: 16
                }
            }
        },
        slideChanged: updateScrollState,
        created: updateScrollState,
    });

    // Slider'ı ürün sayısı değiştiğinde güncelle
    useEffect(() => {
        if (instanceRef.current) {
            instanceRef.current.update();
        }
    }, [itemCount, instanceRef]);

    // Ürün yoksa boş state göster
    if (items.length === 0 && campaignItems.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                        className="w-8 h-8 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {t('noProductsFound')}
                </h3>
            </div>
        );
    }

    const scrollPrev = () => instanceRef.current?.prev();
    const scrollNext = () => instanceRef.current?.next();

    // Check if we need navigation (more slides than visible)
    const needsNavigation = itemCount > (isMobile ? 1 : 2);

    return (
        <section className="flex flex-col py-2 h-full gap-5">
            {/* Header with title and navigation */}
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm md:text-2xl font-bold text-light-brown flex items-center">
                    <span className="border-l-4 border-light-brown mr-4 h-4 md:h-6"></span>
                    {hasFavorites ? t('yourFavorites') : t('recommendedForYou')}
                </h2>

                {/* Desktop Navigation Arrows */}
                {!isMobile && needsNavigation && (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={scrollPrev}
                            disabled={!canScrollPrev}
                            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                canScrollPrev
                                    ? 'border-light-brown text-light-brown hover:bg-light-brown hover:text-white'
                                    : 'border-gray-200 text-gray-300 cursor-not-allowed'
                            }`}
                            aria-label="Previous"
                        >
                            <IoChevronBack className="w-5 h-5" />
                        </button>
                        <button
                            onClick={scrollNext}
                            disabled={!canScrollNext}
                            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                canScrollNext
                                    ? 'border-light-brown text-light-brown hover:bg-light-brown hover:text-white'
                                    : 'border-gray-200 text-gray-300 cursor-not-allowed'
                            }`}
                            aria-label="Next"
                        >
                            <IoChevronForward className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>

            {/* Slider with gradient fade effect */}
            <div className="relative">
                <div ref={sliderRef} className="keen-slider">
                    {/* Campaign cards first */}
                    {campaignItems.map((campaign) => (
                        <div className="keen-slider__slide" key={`campaign-${campaign.id}`}>
                            <CampaignHighlightCard
                                campaign={campaign}
                                onAddToCart={() => addCampaignToBasket(campaign)}
                            />
                        </div>
                    ))}
                    {/* Regular product cards */}
                    {items.map((product) => (
                        <div className="keen-slider__slide" key={product.id}>
                            <HighLightCard
                                product={product}
                                handleSelectProduct={handleSelectProduct}
                            />
                        </div>
                    ))}
                </div>

                {/* Right fade gradient indicator (desktop only) */}
                {!isMobile && canScrollNext && needsNavigation && (
                    <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent pointer-events-none" />
                )}
            </div>
        </section>
    );
}
