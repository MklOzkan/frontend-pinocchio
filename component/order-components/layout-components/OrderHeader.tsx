import React, { useEffect, useState } from 'react';
import { Category } from '@/types/category-product-types';
import { FaListUl } from 'react-icons/fa6';
import { useScreenSize } from '@/hooks/useScreenSize';
import { IoChevronForward, IoChevronBack } from 'react-icons/io5';
import 'keen-slider/keen-slider.min.css';
import { useKeenSlider } from 'keen-slider/react';
import { useOrdersContext } from '@/contexts/OrdersContext';
import { useSearch } from '@/contexts/SearchContext';
import { FaSearch } from 'react-icons/fa';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';

interface OrderHeaderProps {
    categories?: Category[];
    selectedCategory?: string;
    onCategorySelect: (categoryId: string) => void;
    toggleUserMenu?: () => void;
}

export default function OrderHeader({
    categories = [],
    selectedCategory,
    onCategorySelect,
    toggleUserMenu
}: OrderHeaderProps) {
    const { width, isMobile } = useScreenSize({ mobile: 1024 });
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(true);
    const { visibleCategory, scrollToCategory } = useOrdersContext();
    const t = useTranslations();
    const pathname = usePathname();
    const {
        searchQuery,
        updateIncludeDescription,
        updateSearchQuery,
        updateMaxPrice,
        updateMinPrice
    } = useSearch();

    const isOrdersPage = pathname.includes('/orders');

    const handleSearchQueryChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        updateSearchQuery(e.target.value);
    };        

    // Use visibleCategory for highlighting (scroll-based) instead of selectedCategory
    const activeCategory = visibleCategory || selectedCategory;

    const categoryCount = categories.length;

    const updateScrollState = (slider: any) => {
        const details = slider.track.details;
        if (!details) return;

        setCanScrollPrev(details.rel > 0);
        setCanScrollNext(details.rel < details.maxIdx);
    };

    const [sliderRef, instanceRef] = useKeenSlider({
        slides: {
            perView:
                width < 350 ? 1.5 : width < 500 ? 1.9 : width < 728 ? 3.5 : 5,
            spacing: 8
        },
        breakpoints: {
            '(min-width: 640px)': {
                slides: { perView: 3.5, spacing: 8 }
            },
            '(min-width: 768px)': {
                slides: { perView: 4.3, spacing: 8 }
            },
            '(min-width: 1024px)': {
                slides: { perView: 3.6, spacing: 8 }
            },
            '(min-width: 1200px)': {
                slides: { perView: 4.5, spacing: 8 }
            },
            '(min-width: 1400px)': {
                slides: { perView: 6.2, spacing: 8 }
            },
            '(min-width: 1700px)': {
                slides: { perView: 6.7, spacing: 8 }
            }
        },
        slideChanged: updateScrollState,
        created: updateScrollState
    });

    // Update slider when categories change
    useEffect(() => {
        if (instanceRef.current) {
            instanceRef.current.update();
        }
    }, [categoryCount, instanceRef]);

    // Scroll slider to show active category
    useEffect(() => {
        if (activeCategory && instanceRef.current) {
            const categoryIndex = categories.findIndex(
                (cat) => String(cat.id) === activeCategory
            );
            if (categoryIndex !== -1) {
                instanceRef.current.moveToIdx(Math.max(0, categoryIndex - 1));
            }
        }
    }, [activeCategory, categories, instanceRef]);

    // Handle category click - scroll to section
    const handleCategoryClick = (categoryId: string) => {
        scrollToCategory(categoryId);
    };

    const scrollPrev = () => instanceRef.current?.prev();
    const scrollNext = () => instanceRef.current?.next();

    // Check if we need navigation
    const needsNavigation = categoryCount > 4;

    if (!Array.isArray(categories) || categories.length === 0) {
        return (
            <div className="w-full bg-white border-b border-gray-200">
                <div className=" px-4">
                    <div className="flex items-center space-x-2 py-4">
                        <div className="text-gray-500">
                            Loading categories...
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Mobile layout
    if (isMobile) {
        return (
            <div className="w-full mx-auto bg-white sticky top-0 z-40">
                {/* Search Bar */}
                <div className="relative px-4 pt-2">
                    <input
                        type="text"
                        placeholder={t('search') || 'Search...'}
                        className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-full bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-sm transition-all duration-200"
                        autoComplete="off"
                        data-form-type="other"
                        data-lpignore="true"
                        data-1p-ignore="true"
                        spellCheck="false"
                        onChange={handleSearchQueryChange}
                        value={searchQuery}
                        suppressHydrationWarning
                    />
                    <p
                        aria-label="Search"
                        className="absolute right-8 top-1/2 transform -translate-y-1/2 p-1 transition-colors text-gray-400"
                    >
                        <FaSearch size={16} />
                    </p>
                </div>

                {/* Category Slider - sadece search boşken */}
                {searchQuery.trim().length === 0 && (
                    <div className="flex items-center mx-auto px-4 py-3">
                        <button
                            className="hover:bg-gray-100 rounded-md flex-shrink-0 mr-3"
                            title="Menu"
                            aria-label="Open menu"
                            onClick={toggleUserMenu}
                        >
                            <FaListUl size={25} className="text-black" />
                        </button>
                        <div className="flex-1 overflow-hidden py-4">
                            <div ref={sliderRef} className="keen-slider">
                                {categories.map((category) => (
                                    <div
                                        key={category.id}
                                        className="keen-slider__slide"
                                    >
                                        <button
                                            onClick={() =>
                                                handleCategoryClick(
                                                    String(category.id)
                                                )
                                            }
                                            className={`px-3 py-2 w-full min-w-[130px] max-w-[180px] rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                                                activeCategory ===
                                                String(category.id)
                                                    ? 'bg-light-brown text-white border border-orange-300'
                                                    : 'bg-white text-gray-700 hover:bg-gray-200 border border-black/60'
                                            }`}
                                        >
                                            {category.name}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Desktop layout
    return (
        <div className="sticky top-0 z-10 flex-shrink-0 w-full bg-white pr-80 sm:pr-90 md:pr-100 max-w-[1500px] mx-auto pt-4">
            <div className="relative px-4">
                <input
                    key="search-input"
                    type="text"
                    placeholder={t('search') || 'Suche eingeben'}
                    className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-full bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-sm transition-all duration-200"
                    autoComplete="off"
                    data-form-type="other"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    spellCheck="false"
                    onChange={handleSearchQueryChange}
                    value={searchQuery}
                    suppressHydrationWarning
                />
                <p
                    aria-label="Search"
                    className="absolute right-8 top-1/2 transform -translate-y-1/2 p-1 transition-colors text-gray-400"
                >
                    <FaSearch size={16} />
                </p>
            </div>
            {searchQuery.trim().length === 0 && (
                <div className="mx-auto px-4 py-4 flex items-center">
                    <button
                        className="hover:bg-gray-100 rounded-md flex-shrink-0 mr-4"
                        title="Menu"
                        aria-label="Open menu"
                        onClick={toggleUserMenu}
                    >
                        <FaListUl size={28} className="text-black" />
                    </button>

                    {/* Previous Arrow */}
                    {needsNavigation && (
                        <button
                            onClick={scrollPrev}
                            disabled={!canScrollPrev}
                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 mr-2 ${
                                canScrollPrev
                                    ? 'border-light-brown text-light-brown hover:bg-light-brown hover:text-white'
                                    : 'border-gray-200 text-gray-300 cursor-not-allowed'
                            }`}
                            aria-label="Previous categories"
                        >
                            <IoChevronBack className="w-4 h-4" />
                        </button>
                    )}

                    {/* Category Slider */}
                    <div className="relative flex-1 overflow-hidden">
                        <div ref={sliderRef} className="keen-slider">
                            {categories.map((category) => (
                                <div
                                    key={category.id}
                                    className="keen-slider__slide"
                                >
                                    <button
                                        onClick={() =>
                                            handleCategoryClick(
                                                String(category.id)
                                            )
                                        }
                                        className={`px-2 py-2 w-full rounded-full text-sm font-medium whitespace-nowrap transition-colors md:text-xs ${
                                            activeCategory ===
                                            String(category.id)
                                                ? 'bg-light-brown text-white border border-orange-300'
                                                : 'bg-white text-gray-700 hover:bg-gray-200 border border-black/60'
                                        }`}
                                    >
                                        {category.name}
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Right fade gradient */}
                        {canScrollNext && needsNavigation && (
                            <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white to-transparent pointer-events-none" />
                        )}
                    </div>

                    {/* Next Arrow */}
                    {needsNavigation && (
                        <button
                            onClick={scrollNext}
                            disabled={!canScrollNext}
                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 ml-2 ${
                                canScrollNext
                                    ? 'border-light-brown text-light-brown hover:bg-light-brown hover:text-white'
                                    : 'border-gray-200 text-gray-300 cursor-not-allowed'
                            }`}
                            aria-label="Next categories"
                        >
                            <IoChevronForward className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
