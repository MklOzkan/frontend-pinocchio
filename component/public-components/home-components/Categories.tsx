import React, { use, useEffect, useState } from 'react';
import CategoryCard from '@/component/ui/cards/CategoryCard';
import categoryData from '@/data/category-data';
import 'keen-slider/keen-slider.min.css';
import { useKeenSlider } from 'keen-slider/react';
import { useTranslations } from 'next-intl';
import { Category } from '@/types/category-product-types';

export default function Categories({
    categories
}: {
    categories?: Category[];
}) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [categoryLength, setCategoryLength] = useState(0);
    const [perView, setPerView] = useState(1);
    const [preview, setPreview] = useState(1);
    const [spacing, setSpacing] = useState(16);
    const t = useTranslations('homePage.categories');

    useEffect(() => {
        setCategoryLength(categories?.length || 0);
    }, [categories]);

    useEffect(() => {
        // cap preview to the number of available categories (max 6)
        const pv = Math.min(categoryLength || 0, 6);
        setPreview(pv || 1);

        // adjust spacing for small sets so cards don't look too sparse
        if (pv <= 3) {
            setSpacing(46);
        } else {
            setSpacing(16);
        }
    }, [categoryLength]);

    const [sliderRef, instanceRef] = useKeenSlider({
        // base: show slightly more than 1 slide on mobile for peek effect
        slides: { perView: Math.min(1.2, preview), spacing },
        breakpoints: {
            '(min-width: 640px)': {
                slides: { perView: Math.min(2, preview), spacing }
            },
            '(min-width: 768px)': {
                slides: { perView: Math.min(3, preview), spacing }
            },
            '(min-width: 1024px)': {
                slides: {
                    perView: Math.min(
                        preview > 5 ? preview - 1 : preview,
                        preview
                    ),
                    spacing
                }
            },
            '(min-width: 1280px)': { slides: { perView: preview, spacing } }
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

    // Calculate number of dots based on visible cards
    const dotCount = Math.max(categoryLength - perView + 1, 1);

    return (
        <div className="w-full px-4 py-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-light-brown flex items-center">
                    <span className="border-l-4 border-light-brown mr-2 h-6"></span>
                    {t('products')}
                </h2>
            </div>
            <div ref={sliderRef} className="keen-slider">
                {categories?.map((category) => (
                    <div className="keen-slider__slide" key={category.id}>
                        <CategoryCard
                            t={t}
                            id={category.id}
                            title={category.name}
                            image={category.image}
                        />
                    </div>
                ))}
            </div>
            {/* Pagination Dots */}
            <div className="flex justify-center mt-6 gap-4 items-center">
                {Array.from({ length: dotCount }).map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => instanceRef.current?.moveToIdx(idx)}
                        className={`transition-all rounded-full bg-light-brown ${
                            currentSlide === idx
                                ? 'w-4 h-4'
                                : 'w-2 h-2 opacity-60'
                        }`}
                        aria-label={`Go to slide ${idx + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
