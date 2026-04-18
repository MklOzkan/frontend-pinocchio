'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image, { StaticImageData } from 'next/image';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useUpload } from '@/hooks/useUpload';
import { useScreenSize } from '@/hooks/useScreenSize';
import { uploadService } from '@/services/uploadService';
import { UploadFile } from '@/types/upload-types';
import { useRouter } from '@/hooks/useRouterWithLoading';
import Link from 'next/link';
import { useAppAuth } from '@/hooks/useAppAuth';

import BottomNavigation from '@/component/gallery-components/BottomNavigation';
import LoginQuestion from '@/component/greeting-components/sidebars/LoginQuestion';
import TimesSidebar from '@/component/greeting-components/sidebars/TimesSidebar';
import PublicSidebar from '@/component/layout-components/public-layout-component/PublicSidebar';
import MenuInGreeting from '@/component/greeting-components/sidebars/MenuInGreeting';

import greetingLogo from '@/public/assets/images/b_logo.png';
import speisekarteImg from '@/public/assets/images/Speisekarte.png';
import mittagsmenusImg from '@/public/assets/images/Mittagsmenus.png';
import monatshitsImg from '@/public/assets/images/Monatshits.png';
import weinkarteImg from '@/public/assets/images/Weinkarte.png';
import hausgemachtesImg from '@/public/assets/images/Hausgemachtes.png';

const MENU_ORDER = [
    {
        name: 'SPEISEKARTE',
        image: speisekarteImg,
        translationKey: 'speisekarte'
    },
    {
        name: 'MITTAGSMENUS',
        image: mittagsmenusImg,
        translationKey: 'mittagsmenu'
    },
    { name: 'MONATSHITS', image: monatshitsImg, translationKey: 'monatshits' },
    { name: 'WEINKARTE', image: weinkarteImg, translationKey: 'weinkarte' },
    {
        name: 'HAUSGEMACHTE SAUCEN',
        image: hausgemachtesImg,
        translationKey: 'hausgemachtes'
    }
];

interface MenuItemData {
    file: UploadFile;
    image: StaticImageData;
    translationKey: string;
}

export default function MenuPage() {
    const locale = useLocale();
    const t = useTranslations('menuPage');
    const router = useRouter();
    const { accessToken, isAuthenticated } = useAppAuth();
    const { files, isLoading, error } = useUpload();
    const { width, height, isMobile } = useScreenSize({ mobile: 768 });

    const [scrollContainer, setScrollContainer] =
        useState<HTMLDivElement | null>(null);
    const scrollContainerRef = useCallback((node: HTMLDivElement | null) => {
        if (node !== null) {
            setScrollContainer(node);
        }
    }, []);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [downloadingIndex, setDownloadingIndex] = useState<number | null>(
        null
    );

    // Sidebar state (same as gallery)
    const [sidebars, setSidebars] = useState({
        times: false,
        location: false,
        menu: false,
        userMenu: false,
        publicMenu: false,
        deliveryZones: false
    });
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    // Sort files according to MENU_ORDER
    const menuItems: MenuItemData[] = useMemo(() => {
        if (!files || files.length === 0) return [];
        return MENU_ORDER.map((menu) => {
            const file = files.find((f) =>
                f.name.toUpperCase().includes(menu.name)
            );
            return file
                ? {
                      file,
                      image: menu.image,
                      translationKey: menu.translationKey
                  }
                : null;
        }).filter((item): item is MenuItemData => item !== null);
    }, [files]);

    const totalImages = menuItems.length;

    // Calculate images per view based on screen size (same as gallery)
    const imagesPerView = useMemo(() => {
        if (width < 768) return 1;
        if (width < 2000) return 2;
        return 3;
    }, [width]);

    // Base image width for scroll calculations - always equal
    const imageWidthVw = useMemo(() => {
        return 100 / imagesPerView;
    }, [imagesPerView]);

    // Convert wheel scroll (vertical) to horizontal scroll with smooth animation
    useEffect(() => {
        if (!scrollContainer) return;

        let animationId: number | null = null;
        let accumulatedDelta = 0;

        const smoothScroll = () => {
            if (Math.abs(accumulatedDelta) > 0.5) {
                const scrollAmount = accumulatedDelta * 0.12;
                scrollContainer.scrollLeft += scrollAmount;
                accumulatedDelta -= scrollAmount;
                animationId = requestAnimationFrame(smoothScroll);
            } else {
                accumulatedDelta = 0;
                animationId = null;
            }
        };

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            e.stopPropagation();
            accumulatedDelta += e.deltaY;
            if (animationId === null) {
                animationId = requestAnimationFrame(smoothScroll);
            }
        };

        window.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            window.removeEventListener('wheel', handleWheel);
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
            }
        };
    }, [scrollContainer]);

    // Track current index based on scroll position
    useEffect(() => {
        if (!scrollContainer) return;

        const handleScroll = () => {
            const scrollLeft = scrollContainer.scrollLeft;
            const imageWidth = (imageWidthVw / 100) * window.innerWidth;
            const newIndex = Math.round(scrollLeft / imageWidth);
            setCurrentIndex(Math.max(0, Math.min(newIndex, totalImages - 1)));
        };

        scrollContainer.addEventListener('scroll', handleScroll, {
            passive: true
        });
        return () =>
            scrollContainer.removeEventListener('scroll', handleScroll);
    }, [scrollContainer, imageWidthVw, totalImages]);

    // Navigate to specific image (for buttons)
    const navigateToImage = useCallback(
        (index: number) => {
            if (!scrollContainer || totalImages === 0) return;
            let newIndex = index;
            if (newIndex < 0) newIndex = 0;
            if (newIndex >= totalImages) newIndex = totalImages - 1;
            const imageWidth = (imageWidthVw / 100) * window.innerWidth;
            scrollContainer.scrollTo({
                left: newIndex * imageWidth,
                behavior: 'smooth'
            });
        },
        [scrollContainer, totalImages, imageWidthVw]
    );

    const navigateLeft = useCallback(() => {
        navigateToImage(currentIndex - 1);
    }, [currentIndex, navigateToImage]);

    const navigateRight = useCallback(() => {
        navigateToImage(currentIndex + 1);
    }, [currentIndex, navigateToImage]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') navigateLeft();
            else if (e.key === 'ArrowRight') navigateRight();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [navigateLeft, navigateRight]);

    // PDF open handler
    const handleOpenPdf = async (file: UploadFile, index: number) => {
        setDownloadingIndex(index);
        try {
            const url = uploadService.getFileUrl(file.name);
            if (!url) throw new Error('File URL is invalid');
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Failed to open PDF:', error);
        } finally {
            setDownloadingIndex(null);
        }
    };

    // Sidebar toggle handlers
    const toggleSidebar = (key: keyof typeof sidebars) => {
        setSidebars((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    // Reservation handler
    const handleReservation = (e: React.MouseEvent) => {
        e.preventDefault();
        if (isAuthenticated && accessToken) {
            router.push(`/${locale}/service/reservation`);
        } else {
            setIsLoginModalOpen(true);
        }
    };

    const handleReservationForMenuButton = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsLoginModalOpen(true);
    };

    const handleLogin = () => {
        router.push(`/${locale}/login?redirect=/service/reservation`);
        setIsLoginModalOpen(false);
    };

    const handleRegister = () => {
        router.push(`/${locale}/register`);
        setIsLoginModalOpen(false);
    };

    const handleContinueWithoutLogin = () => {
        router.push(`/${locale}/service/reservation`);
        setIsLoginModalOpen(false);
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-golden-brown border-t-transparent rounded-full animate-spin" />
                    <p className="text-white/70 text-sm">
                        {t('loading') || 'Loading menus...'}
                    </p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center">
                <div className="text-center text-white">
                    <p className="text-xl">
                        {t('error') || 'Failed to load menus'}
                    </p>
                </div>
            </div>
        );
    }

    // Empty state
    if (!menuItems || menuItems.length === 0) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center">
                <div className="text-center text-white">
                    <p className="text-xl">
                        {t('empty') || 'No menus available'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black overflow-hidden select-none">
            {/* Logo */}
            <div>
                <Link
                    href={`/${locale}`}
                    className={`relative ${height < 500 ? 'top-4' : 'top-10'} flex left-1/2 transform -translate-x-1/2 z-40 ${height < 500 && width < 640 ? 'h-12 w-12' : 'h-16 w-16 400:h-20 400:w-20'} ${height < 900 ? '800:h-18 800:w-18' : '800:h-25 800:w-25'} transition-transform hover:scale-105`}
                >
                    <Image
                        src={greetingLogo}
                        alt="Logo"
                        fill
                        sizes="10vw"
                        className="object-contain w-auto h-auto"
                    />
                </Link>
            </div>

            {/* Horizontal Scroll Container */}
            <div
                ref={scrollContainerRef}
                className="absolute inset-0 flex items-center overflow-x-auto overflow-y-hidden scrollbar-hide touch-auto"
            >
                {menuItems.map((item, index) => (
                    <div
                        key={item.file.id || item.file.name}
                        className="relative flex-shrink-0 h-screen cursor-pointer group"
                        style={{ width: `${imageWidthVw}vw` }}
                        onClick={() => handleOpenPdf(item.file, index)}
                    >
                        <div className="relative w-full h-full">
                            <Image
                                src={item.image}
                                alt={item.file.name}
                                fill
                                sizes={`${imageWidthVw}vw`}
                                priority={index < 3}
                                className="object-cover transition-all duration-300 group-hover:brightness-75"
                                placeholder="blur"
                            />
                        </div>

                        {/* Card name overlay */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                            <div className="text-center">
                                <p
                                    className={`font-serif italic text-yellow-100 ${height < 500 ? 'text-sm' : 'text-xl'} ${height < 900 ? 'md:text-xl' : 'md:text-2xl'} tracking-widest mb-1 font-bold text-shadow-xl tracking-widest uppercase`}
                                >
                                    PINOCCHIO
                                </p>
                                <h2
                                    className={`font-serif italic text-white ${height < 500 ? 'text-xl' : 'text-3xl'} ${height < 900 ? 'md:text-3xl lg:text-4xl' : 'md:text-4xl lg:text-5xl'} font-medium text-shadow-lg uppercase tracking-tidest`}
                                >
                                    {t(`cards.${item.translationKey}`)}
                                </h2>
                            </div>
                        </div>

                        {/* Loading overlay */}
                        {downloadingIndex === index && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-10">
                                <Loader2 className="w-10 h-10 text-white animate-spin" />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Navigation Arrows */}
            <button
                onClick={navigateLeft}
                disabled={currentIndex === 0}
                className={`absolute left-2 md:left-8 top-1/3 sm:top-1/2 -translate-y-1/2 z-20
                    w-8 h-8 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full
                    flex items-center justify-center
                    bg-white/10 backdrop-blur-sm border border-white/20
                    text-white transition-all duration-300
                    hover:bg-white/20 hover:scale-110
                    disabled:opacity-0 disabled:pointer-events-none
                `}
                aria-label="Previous menu"
            >
                <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7" />
            </button>

            <button
                onClick={navigateRight}
                disabled={currentIndex >= totalImages - 1}
                className={`absolute right-2 md:right-8 top-1/3 sm:top-1/2 -translate-y-1/2 z-20
                    w-8 h-8 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full
                    flex items-center justify-center
                    bg-white/10 backdrop-blur-sm border border-white/20
                    text-white transition-all duration-300
                    hover:bg-white/20 hover:scale-110
                    disabled:opacity-0 disabled:pointer-events-none
                `}
                aria-label="Next menu"
            >
                <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7" />
            </button>

            {/* Sidebars */}
            <MenuInGreeting
                isOpen={sidebars.menu}
                toggleMenu={() => toggleSidebar('menu')}
                onReservation={handleReservationForMenuButton}
                height={height}
                width={width}
            />
            <TimesSidebar
                isOpen={sidebars.times}
                onToggleSidebar={() => toggleSidebar('times')}
            />

            <LoginQuestion
                onLogin={handleLogin}
                onRegister={handleRegister}
                onContinueWithoutLogin={handleContinueWithoutLogin}
                isOpen={isLoginModalOpen}
                onToggleSidebar={() => setIsLoginModalOpen(false)}
            />

            <PublicSidebar
                isOpen={sidebars.publicMenu}
                toggleSidebar={() => toggleSidebar('publicMenu')}
                onToggleDeliveryZonesModal={(e) => {
                    e?.preventDefault();
                    toggleSidebar('deliveryZones');
                }}
            />

            {/* Bottom Navigation */}
            <BottomNavigation
                onOpenTimes={() => toggleSidebar('times')}
                onOpenMenu={() => toggleSidebar('menu')}
                onReservation={handleReservation}
                isMobile={isMobile}
                width={width}
                height={height}
            />
        </div>
    );
}
