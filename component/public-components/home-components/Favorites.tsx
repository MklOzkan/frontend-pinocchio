'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { ProductResponseForUser } from '@/types/category-product-types';
import 'keen-slider/keen-slider.min.css';
import { useKeenSlider } from 'keen-slider/react';
import FavoritesCard from '@/component/ui/cards/FavoritesCard';

export default function Favorites({
    products
}: {
    products: ProductResponseForUser[] | undefined;
}) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [categoryLength, setCategoryLength] = useState(0);
    const [perView, setPerView] = useState(1);
    const [preview, setPreview] = useState(1);
    const [spacing, setSpacing] = useState(16);
    const items = useMemo(
        () => (Array.isArray(products) ? products : []),
        [products]
    );

    // determine perView capped to

    useEffect(() => {
        setCategoryLength(products?.length || 0);
    }, [products]);

    useEffect(() => {
        // cap preview to the number of available categories (max 6)
        const pv = Math.min(categoryLength || 0, 3);
        setPreview(pv || 1);

        // adjust spacing for small sets so cards don't look too sparse
        if (pv <= 3) {
            setSpacing(46);
        } else {
            setSpacing(16);
        }
    }, [categoryLength]);

    const [sliderRef, instanceRef] = useKeenSlider({
        slides: { perView: Math.min(1.2, preview), spacing },
        breakpoints: {
            '(min-width: 640px)': {
                slides: { perView: Math.min(2, preview), spacing }
            },
            '(min-width: 1024px)': { slides: { perView: preview, spacing } }
        },
        slideChanged(slider) {
            setCurrentSlide(slider.track.details.rel);
        },
        created(slider) {
            const slidesOption = slider.options.slides;
            const pv =
                slidesOption &&
                typeof slidesOption === 'object' &&
                typeof (slidesOption as any).perView === 'number'
                    ? Math.floor((slidesOption as any).perView)
                    : 1;
            setPerView(pv);
        },
        updated(slider) {
            const slidesOption = slider.options.slides;
            const pv =
                slidesOption &&
                typeof slidesOption === 'object' &&
                typeof (slidesOption as any).perView === 'number'
                    ? Math.floor((slidesOption as any).perView)
                    : 1;
            setPerView(pv);
        }
    });

    const dotCount = Math.max(categoryLength - perView + 1, 1);

    // maintain same visual height even if no products
    if (items.length === 0) {
        return (
            <section className="w-full px-4 py-6">
                <h2 className="text-2xl font-bold text-light-brown mb-4">
                    Meine Lieblingsbestellungen
                </h2>
                <div className="bg-white rounded-lg shadow-sm p-6 min-h-[220px] flex items-center justify-center">
                    <span className="text-gray-500">No products available</span>
                </div>
            </section>
        );
    }

    return (
        <section className="flex flex-col w-full px-4 py-6 h-full gap-5">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-light-brown flex items-center">
                    <span className="border-l-4 border-light-brown mr-4 h-6"></span>
                    Meine Lieblingsbestellungen
                </h2>
            </div>

            <div ref={sliderRef} className="keen-slider">
                {items.map((p) => (
                    <div className="keen-slider__slide" key={p.id}>
                        <FavoritesCard product={p} />
                    </div>
                ))}
            </div>

            {/* Dots / simple pagination */}
            <div className="flex justify-center mt-6 gap-3 items-center">
                {Array.from({ length: dotCount }).map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => instanceRef.current?.moveToIdx(idx)}
                        className={`${
                            currentSlide === idx
                                ? 'w-4 h-4'
                                : 'w-2 h-2 opacity-60'
                        } rounded-full bg-light-brown/70`}
                        aria-label={`Go to favorite ${idx + 1}`}
                        title={`Go to favorite ${idx + 1}`}
                    />
                ))}
            </div>
        </section>
    );
}
