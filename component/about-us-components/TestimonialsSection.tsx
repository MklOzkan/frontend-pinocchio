'use client';

import { useTranslations } from 'next-intl';
import { useState, useRef, useEffect } from 'react';
import { IoStar, IoStarHalf, IoChevronBack, IoChevronForward } from 'react-icons/io5';

interface Testimonial {
    id: string;
    title: string;
    content: string;
    author: string;
    rating: number;
}

export default function TestimonialsSection() {
    const t = useTranslations('aboutUsPage');
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    const testimonials: Testimonial[] = [
        {
            id: '1',
            title: t('testimonials.reviews.review1.title'),
            content: t('testimonials.reviews.review1.content'),
            author: 'Laura W. aus Bern',
            rating: 4.5,
        },
        {
            id: '2',
            title: t('testimonials.reviews.review2.title'),
            content: t('testimonials.reviews.review2.content'),
            author: 'Laura W. aus Bern',
            rating: 4.5,
        },
        {
            id: '3',
            title: t('testimonials.reviews.review3.title'),
            content: t('testimonials.reviews.review3.content'),
            author: 'Laura W. aus Bern',
            rating: 4.5,
        },
        {
            id: '4',
            title: t('testimonials.reviews.review4.title'),
            content: t('testimonials.reviews.review4.content'),
            author: 'Sophie',
            rating: 4.5,
        },
    ];

    const renderStars = (rating: number) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        return (
            <div className="flex items-center gap-0.5">
                {[...Array(fullStars)].map((_, index) => (
                    <IoStar key={index} className="w-4 h-4 text-light-brown" />
                ))}
                {hasHalfStar && <IoStarHalf className="w-4 h-4 text-light-brown" />}
            </div>
        );
    };

    const checkScrollButtons = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    useEffect(() => {
        checkScrollButtons();
        const container = scrollContainerRef.current;
        if (container) {
            container.addEventListener('scroll', checkScrollButtons);
            window.addEventListener('resize', checkScrollButtons);
        }
        return () => {
            if (container) {
                container.removeEventListener('scroll', checkScrollButtons);
            }
            window.removeEventListener('resize', checkScrollButtons);
        };
    }, []);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = 320;
            const newScrollLeft =
                direction === 'left'
                    ? scrollContainerRef.current.scrollLeft - scrollAmount
                    : scrollContainerRef.current.scrollLeft + scrollAmount;

            scrollContainerRef.current.scrollTo({
                left: newScrollLeft,
                behavior: 'smooth',
            });
        }
    };

    return (
        <section className="w-full py-8 md:py-12 lg:py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Title */}
                <div className="flex items-center mb-8">
                    <div className="w-1 h-6 bg-light-brown mr-3"></div>
                    <h2 className="text-light-brown text-lg sm:text-xl lg:text-2xl font-medium">
                        {t('testimonials.title')}
                    </h2>
                </div>

                {/* Testimonials Carousel Container */}
                <div className="relative">
                    {/* Left Arrow */}
                    <button
                        onClick={() => scroll('left')}
                        disabled={!canScrollLeft}
                        className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 shadow-lg flex items-center justify-center transition-all duration-300 -ml-2 sm:-ml-5 ${
                            canScrollLeft
                                ? 'opacity-100 hover:bg-light-brown hover:text-white cursor-pointer'
                                : 'opacity-0 cursor-not-allowed pointer-events-none'
                        }`}
                        aria-label="Scroll left"
                    >
                        <IoChevronBack className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {/* Right Arrow */}
                    <button
                        onClick={() => scroll('right')}
                        disabled={!canScrollRight}
                        className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 shadow-lg flex items-center justify-center transition-all duration-300 -mr-2 sm:-mr-5 ${
                            canScrollRight
                                ? 'opacity-100 hover:bg-light-brown hover:text-white cursor-pointer'
                                : 'opacity-0 cursor-not-allowed pointer-events-none'
                        }`}
                        aria-label="Scroll right"
                    >
                        <IoChevronForward className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {/* Scrollable Container */}
                    <div
                        ref={scrollContainerRef}
                        className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-hide py-4 scroll-smooth"
                        style={{ scrollSnapType: 'x mandatory' }}
                    >
                        {testimonials.map((testimonial) => (
                            <div
                                key={testimonial.id}
                                className="flex-shrink-0 w-[280px] sm:w-[300px] lg:w-[320px] bg-gray-50 p-5 sm:p-6 rounded-lg"
                                style={{ scrollSnapAlign: 'start' }}
                            >
                                {/* Author and Stars Row */}
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-gray-700 text-sm font-medium">
                                        {testimonial.author}
                                    </span>
                                    {renderStars(testimonial.rating)}
                                </div>

                                {/* Title */}
                                <h3 className="text-gray-800 text-base font-semibold mb-3 italic">
                                    &ldquo;{testimonial.title}&rdquo;
                                </h3>

                                {/* Content */}
                                <p className="text-gray-600 text-sm leading-relaxed">
                                    {testimonial.content}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
