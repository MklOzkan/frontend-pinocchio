'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image, { StaticImageData } from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useScreenSize } from '@/hooks/useScreenSize';

import togetherImage from '@/public/assets/about-us/together.jpeg';
import evrenImage from '@/public/assets/about-us/evren.jpeg';
import raffaeleImage from '@/public/assets/about-us/raffaele.jpeg';
import denisaImage from '@/public/assets/about-us/denisa.jpeg';
import agaImage from '@/public/assets/about-us/aga.jpeg';
import elisabethImage from '@/public/assets/about-us/elisabeth.jpeg';
import tolgaImage from '@/public/assets/about-us/tolga.jpeg';
import pinocchioLogo from '@/public/assets/images/pinnochio-logo.png';
import TimesSidebar from '@/component/greeting-components/sidebars/TimesSidebar';

interface TeamMember {
    id: string;
    name: string;
    translationKey: string;
    image: StaticImageData;
}

const TEAM_MEMBERS: TeamMember[] = [
    {
        id: 'evren',
        name: 'Evren Haciömeroglu',
        translationKey: 'evren',
        image: evrenImage
    },
    {
        id: 'raffaele',
        name: 'Raffaele Ianniello',
        translationKey: 'raffaele',
        image: raffaeleImage
    },
    {
        id: 'denisa',
        name: 'Denisa Sebökova',
        translationKey: 'denisa',
        image: denisaImage
    },
    {
        id: 'aga',
        name: 'Aga Haciömeroglu',
        translationKey: 'aga',
        image: agaImage
    },
    {
        id: 'elisabeth',
        name: 'Elisabeth Kouzmina',
        translationKey: 'elisabeth',
        image: elisabethImage
    },
    {
        id: 'tolga',
        name: 'Tolga Haciömeroglu',
        translationKey: 'tolga',
        image: tolgaImage
    }
];

export default function AboutUsPage() {
    const locale = useLocale();
    const t = useTranslations('aboutUsPage');
    const { width, height } = useScreenSize({ mobile: 768 });
    const [isTimesOpen, setTimesOpen] = useState(false);
    const [scrollContainer, setScrollContainer] =
        useState<HTMLDivElement | null>(null);
    const scrollContainerRef = useCallback((node: HTMLDivElement | null) => {
        if (node !== null) {
            setScrollContainer(node);
        }
    }, []);
    const [currentIndex, setCurrentIndex] = useState(0);
    const slideRefs = React.useRef<(HTMLDivElement | null)[]>([]);
    const setSlideRef = useCallback(
        (index: number) => (el: HTMLDivElement | null) => {
            slideRefs.current[index] = el;
        },
        []
    );

    const itemsPerView = useMemo(() => {
        if (width < 768) return 1;
        if (width < 1200) return 2;
        return 4;
    }, [width]);

    const cardWidthVw = useMemo(() => 100 / itemsPerView, [itemsPerView]);

    const heroWidthVw = useMemo(() => {
        if (itemsPerView >= 4) return cardWidthVw * 3; // desktop: 75vw
        return 100; // mobil/tablet: 100vw
    }, [itemsPerView, cardWidthVw]);

    // Total items: 1 hero + 7 team + 1 testimonials + 1 footer = 10
    const totalItems = 1 + TEAM_MEMBERS.length + 1 + 1;

    useEffect(() => {
        if (!scrollContainer) return;

        const handleScroll = () => {
            const scrollLeft = scrollContainer.scrollLeft;
            let closestIndex = 0;
            let closestDistance = Infinity;
            slideRefs.current.forEach((el, index) => {
                if (el) {
                    const distance = Math.abs(el.offsetLeft - scrollLeft);
                    if (distance < closestDistance) {
                        closestDistance = distance;
                        closestIndex = index;
                    }
                }
            });
            setCurrentIndex(closestIndex);
        };

        scrollContainer.addEventListener('scroll', handleScroll, {
            passive: true
        });
        return () =>
            scrollContainer.removeEventListener('scroll', handleScroll);
    }, [scrollContainer]);

    const navigateToItem = useCallback(
        (index: number) => {
            if (!scrollContainer) return;
            const clampedIndex = Math.max(0, Math.min(index, totalItems - 1));
            const slideEl = slideRefs.current[clampedIndex];
            if (slideEl) {
                scrollContainer.scrollTo({
                    left: slideEl.offsetLeft,
                    behavior: 'smooth'
                });
            }
        },
        [scrollContainer, totalItems]
    );

    const navigateLeft = useCallback(() => {
        navigateToItem(currentIndex - 1);
    }, [currentIndex, navigateToItem]);

    const navigateRight = useCallback(() => {
        navigateToItem(currentIndex + 1);
    }, [currentIndex, navigateToItem]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') navigateLeft();
            else if (e.key === 'ArrowRight') navigateRight();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [navigateLeft, navigateRight]);

    // Convert wheel scroll to horizontal snap navigation
    useEffect(() => {
        if (!scrollContainer) return;

        let wheelTimeout: ReturnType<typeof setTimeout> | null = null;
        let isScrolling = false;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            e.stopPropagation();

            if (isScrolling) return;

            const direction = e.deltaY > 0 ? 1 : -1;
            const nextIndex = Math.max(
                0,
                Math.min(currentIndex + direction, totalItems - 1)
            );

            if (nextIndex !== currentIndex) {
                isScrolling = true;
                navigateToItem(nextIndex);

                if (wheelTimeout) clearTimeout(wheelTimeout);
                wheelTimeout = setTimeout(() => {
                    isScrolling = false;
                }, 600);
            }
        };

        window.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            window.removeEventListener('wheel', handleWheel);
            if (wheelTimeout) clearTimeout(wheelTimeout);
        };
    }, [scrollContainer, currentIndex, totalItems, navigateToItem]);

    const toggleTimesSidebar = (e: React.MouseEvent) => {
        e.preventDefault();
        setTimesOpen(!isTimesOpen);
    };

    return (
        <>
            <TimesSidebar
                isOpen={isTimesOpen}
                onToggleSidebar={toggleTimesSidebar}
            />
            <div
                className={`fixed inset-0 bg-white overflow-hidden select-none ${height < 700 ? 'top-16' : 'top-25'}`}
            >
                {/* Horizontal Scroll Container */}
                <div
                    ref={scrollContainerRef}
                    className="absolute inset-0 flex overflow-x-auto overflow-y-hidden scrollbar-hide touch-auto snap-x snap-mandatory"
                >
                    {/* ========== HERO (text + image combined) ========== */}
                    {(() => {
                        const isShortDesktop = height < 700 && width >= 768;
                        return (
                            <div
                                ref={setSlideRef(0)}
                                className={`flex-shrink-0 h-full flex snap-start ${isShortDesktop ? 'flex-row items-center gap-6 pt-2 md:pt-4' : 'flex-col xl:flex-row items-start xl:items-center pt-24 md:pt-28'} xl:pt-0 px-4 md:px-8 lg:px-12`}
                                style={{ width: `${heroWidthVw}vw` }}
                            >
                                {/* Hero Image */}
                                <div
                                    className={`${isShortDesktop ? 'w-3/5 h-[75vh]' : 'w-full xl:w-3/5 order-2 xl:order-2 mt-4 xl:mt-0 xl:mb-16'} flex-shrink-0`}
                                >
                                    <div
                                        className={`relative w-full ${isShortDesktop ? 'h-full' : 'h-[35vh] md:h-[45vh] lg:h-[50vh]'} rounded-xl overflow-hidden shadow-lg`}
                                    >
                                        <Image
                                            src={togetherImage}
                                            alt={t('hero.imageAlt')}
                                            fill
                                            className="object-cover"
                                            sizes={`${heroWidthVw}vw`}
                                            priority
                                            placeholder="blur"
                                        />
                                    </div>
                                </div>

                                {/* Hero Text */}
                                <div
                                    className={`flex flex-col items-start ${isShortDesktop ? 'w-2/5 justify-center' : 'xl:w-2/5 xl:pr-6 pl-4 xl:pl-10 order-1 xl:order-1'}`}
                                >
                                    <h1
                                        className={`text-light-brown ${isShortDesktop ? 'text-sm sm:text-base' : 'text-xl sm:text-3xl'} font-semibold mb-2 italic leading-tight`}
                                    >
                                        {t('hero.title')}
                                    </h1>
                                    <p
                                        className={`text-gray-700 ${isShortDesktop ? 'text-xs sm:text-sm' : 'text-xs sm:text-lg'} leading-relaxed`}
                                    >
                                        {t('hero.description')}
                                    </p>
                                </div>
                            </div>
                        );
                    })()}

                    {/* ========== TEAM MEMBERS (each member is a separate slide) ========== */}
                    {TEAM_MEMBERS.map((member, index) => {
                        const isShortDesktop = height < 700 && width >= 768;

                        return (
                            <div
                                key={member.id}
                                ref={setSlideRef(1 + index)}
                                className={`flex-shrink-0 h-screen flex snap-start ${isShortDesktop ? 'flex-row items-center gap-6 pt-2 md:pt-4' : 'flex-col justify-start pt-24 md:pt-28'} pb-4 px-4 md:px-5 lg:px-6 overflow-hidden`}
                                style={{ width: `${cardWidthVw}vw` }}
                            >
                                {/* Photo */}
                                <div
                                    className={`${isShortDesktop ? 'w-1/2 h-[75vh]' : 'w-full'} flex-shrink-0`}
                                >
                                    {/* Name & Role — above photo on normal screens */}
                                    {!isShortDesktop && (
                                        <>
                                            <h2 className="text-light-brown text-base sm:text-lg lg:text-xl font-semibold">
                                                {member.name}
                                            </h2>
                                            <p className="text-gray-800 text-xs sm:text-sm mt-0.5 mb-3">
                                                {t(
                                                    `team.members.${member.translationKey}.role`
                                                )}
                                            </p>
                                        </>
                                    )}
                                    <div
                                        className={`relative ${isShortDesktop ? 'h-full' : 'h-[40vh] md:h-[45vh] lg:h-[50vh]'} rounded-xl overflow-hidden shadow-lg`}
                                    >
                                        <Image
                                            src={member.image}
                                            alt={member.name}
                                            fill
                                            className="object-cover"
                                            sizes={`${cardWidthVw}vw`}
                                            placeholder="blur"
                                        />
                                    </div>
                                </div>

                                {/* Name/Role + Quote — right side on short desktop */}
                                <div
                                    className={`flex flex-col items-start ${isShortDesktop ? 'w-1/2 justify-center' : 'pt-3'}`}
                                >
                                    {isShortDesktop && (
                                        <>
                                            <h2 className="text-light-brown text-sm sm:text-base font-semibold">
                                                {member.name}
                                            </h2>
                                            <p className="text-gray-800 text-xs sm:text-sm mt-0.5 mb-2">
                                                {t(
                                                    `team.members.${member.translationKey}.role`
                                                )}
                                            </p>
                                        </>
                                    )}
                                    <p
                                        className={`text-gray-800 ${isShortDesktop ? 'text-xs sm:text-sm' : 'text-xs sm:text-lg'} leading-relaxed`}
                                    >
                                        {t(
                                            `team.members.${member.translationKey}.description`
                                        )}
                                    </p>
                                </div>
                            </div>
                        );
                    })}

                    {/* ========== FOOTER / CTA ========== */}
                    <div
                        ref={setSlideRef(9)}
                        className="flex-shrink-0 h-screen flex items-center justify-center snap-start bg-footer-bg px-4 sm:px-8 md:px-12 lg:px-20"
                        style={{ width: `${cardWidthVw}vw` }}
                    >
                        <div
                            className={`text-center px-4 ${height < 700 ? 'gap-4' : 'gap-10'} flex flex-col`}
                        >
                            {/* Logo */}
                            <Link
                                href={`/${locale}`}
                                className={`inline-block ${height < 700 ? 'mb-2' : 'mb-8'} transition-transform hover:scale-105`}
                            >
                                <div
                                    className={`relative ${height < 700 ? 'w-32 h-12 sm:w-40 sm:h-16' : 'w-40 h-16 sm:w-48 sm:h-20 lg:w-56 lg:h-24'} mx-auto`}
                                >
                                    <Image
                                        src={pinocchioLogo}
                                        alt="Pinocchio Ristorante-Pizzeria"
                                        fill
                                        className="object-contain"
                                        sizes="224px"
                                    />
                                </div>
                            </Link>

                            {/* Links */}
                            <nav
                                className={`flex flex-col items-start ${height < 700 ? 'gap-1.5 sm:gap-2' : 'gap-3 sm:gap-4'}`}
                            >
                                <button
                                    onClick={toggleTimesSidebar}
                                    className={`text-burnt-umber hover:text-burnt-umber-hover transition-colors ${height < 700 ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg'} font-medium`}
                                >
                                    {t('cta.openingHours')}
                                </button>
                                <Link
                                    href={`/${locale}/contact`}
                                    className={`text-burnt-umber hover:text-burnt-umber-hover transition-colors ${height < 700 ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg'} font-medium`}
                                >
                                    {t('cta.contact')}
                                </Link>
                                <Link
                                    href={`/${locale}/orders`}
                                    className={`text-burnt-umber hover:text-burnt-umber-hover transition-colors ${height < 700 ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg'} font-medium`}
                                >
                                    {t('cta.order')}
                                </Link>
                                <Link
                                    href={`/${locale}/reservation`}
                                    className={`text-burnt-umber hover:text-burnt-umber-hover transition-colors ${height < 700 ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg'} font-medium`}
                                >
                                    {t('cta.button')}
                                </Link>
                            </nav>
                        </div>
                    </div>
                </div>

                {/* Navigation Arrows */}
                <button
                    onClick={navigateLeft}
                    disabled={currentIndex === 0}
                    className={`absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20
                    w-12 h-12 md:w-14 md:h-14 rounded-full
                    flex items-center justify-center
                    bg-white/10 backdrop-blur-sm border border-white/20
                    text-gray-700 transition-all duration-300
                    hover:bg-white/30 hover:scale-110
                    disabled:opacity-0 disabled:pointer-events-none`}
                    aria-label="Previous slide"
                >
                    <ChevronLeft className="w-6 h-6 md:w-7 md:h-7" />
                </button>

                <button
                    onClick={navigateRight}
                    disabled={currentIndex >= totalItems - 1}
                    className={`absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20
                    w-12 h-12 md:w-14 md:h-14 rounded-full
                    flex items-center justify-center
                    bg-white/10 backdrop-blur-sm border border-white/20
                    text-gray-700 transition-all duration-300
                    hover:bg-white/30 hover:scale-110
                    disabled:opacity-0 disabled:pointer-events-none`}
                    aria-label="Next slide"
                >
                    <ChevronRight className="w-6 h-6 md:w-7 md:h-7" />
                </button>
            </div>
        </>
    );
}
