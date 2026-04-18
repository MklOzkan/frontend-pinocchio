'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryPublicResponse } from '@/types/gallery-types';
import { galleryService } from '@/services/galleryService';
import BottomNavigation from '@/component/gallery-components/BottomNavigation';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useRouter } from '@/hooks/useRouterWithLoading';
import LoginQuestion from '@/component/greeting-components/sidebars/LoginQuestion';
import TimesSidebar from '@/component/greeting-components/sidebars/TimesSidebar';
import PublicSidebar from '@/component/layout-components/public-layout-component/PublicSidebar';
import MenuInGreeting from '@/component/greeting-components/sidebars/MenuInGreeting';
import Link from 'next/link';
import greetingLogo from '@/public/assets/images/b_logo.png';
import { useAppAuth } from '@/hooks/useAppAuth';

// Entdecke La Piazza text overlay with scroll indicator
const WelcomeOverlay = ({
    visible,
    discoverText,
    restaurantName
}: {
    visible: boolean;
    discoverText: string;
    restaurantName: string;
}) => {
    return (
        <div
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none transition-opacity duration-500 ${
                visible ? 'opacity-100' : 'opacity-0'
            }`}
        >
            <div className="text-center">
                <p className="text-white/90 text-xl sm:text-3xl md:text-4xl lg:text-5xl italic mb-2 font-serif italic text-shadow-lg uppercase tracking-tidest">
                    {discoverText}
                </p>
                <h1 className="font-serif italic text-yellow-100 text-3xl sm:text-5xl md:text-6xl lg:text-7xl italic text-shadow-lg uppercase tracking-tidest">
                    {restaurantName}
                </h1>
            </div>
            {/* Scroll indicator below text */}
            <div className="mt-6 sm:mt-8">
                <div className="w-10 h-20 rounded-full border-2 border-white/60 flex justify-center pt-2">
                    <div>
                        <div className="w-1.5 h-4.5 bg-white/80 rounded-full animate-scroll-duration" />
                        <div className="w-1.5 h-1.5 bg-white/80 rounded-full animate-scroll-drip" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function GalleryPage() {
    const locale = useLocale();
    const t = useTranslations('galleryPage');
    const router = useRouter();
    const pathname = usePathname();
    const { accessToken, isAuthenticated } = useAppAuth();
    const [scrollContainer, setScrollContainer] =
        useState<HTMLDivElement | null>(null);
    const scrollContainerRef = useCallback((node: HTMLDivElement | null) => {
        if (node !== null) {
            setScrollContainer(node);
        }
    }, []);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showOverlay, setShowOverlay] = useState(true);
    const { width, height, isMobile } = useScreenSize({ mobile: 768 });

    // Consolidated state management
    const [sidebars, setSidebars] = useState({
        times: false,
        location: false,
        menu: false,
        userMenu: false,
        publicMenu: false,
        deliveryZones: false
    });
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    const isGalleryPage =
        pathname.includes('/gallery') || pathname.includes('/galery');

    const {
        data: galleryImages,
        isLoading,
        error
    } = useQuery<GalleryPublicResponse[]>({
        queryKey: ['gallery', locale],
        queryFn: () => galleryService.getGalleryImages({ locale }),
        enabled: isGalleryPage,
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false
    });

    const totalImages = galleryImages?.length || 0;

    // Calculate images per view based on screen size
    const imagesPerView = useMemo(() => {
        if (width < 768) return 1;
        if (width < 2000) return 2;
        return 3;
    }, [width]);

    // Responsive image width - handles last images for odd counts
    const getImageWidth = useCallback(
        (index: number) => {
            const baseWidth = 100 / imagesPerView;

            if (totalImages === 0) return baseWidth;

            // Calculate remaining images at the end
            const remainder = totalImages % imagesPerView;

            // If there's a remainder and this is one of the last images
            if (remainder > 0 && index >= totalImages - remainder) {
                // Distribute full width among remaining images
                return 100 / remainder;
            }

            return baseWidth;
        },
        [imagesPerView, totalImages]
    );

    // Base image width for scroll calculations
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
            // Prevent default vertical scroll behavior
            e.preventDefault();
            e.stopPropagation();

            // Accumulate delta for smoother scrolling
            accumulatedDelta += e.deltaY;

            // Start animation if not already running
            if (animationId === null) {
                animationId = requestAnimationFrame(smoothScroll);
            }
        };

        // Use window-level event to ensure capture
        window.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            window.removeEventListener('wheel', handleWheel);
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
            }
        };
    }, [scrollContainer]);

    // Track current index and scroll progress based on scroll position
    useEffect(() => {
        if (!scrollContainer) return;

        const handleScroll = () => {
            const scrollLeft = scrollContainer.scrollLeft;
            const imageWidth = (imageWidthVw / 100) * window.innerWidth;
            const newIndex = Math.round(scrollLeft / imageWidth);
            setCurrentIndex(Math.max(0, Math.min(newIndex, totalImages - 1)));

            // Calculate scroll progress and hide overlay when scrolled
            const progress = Math.min(scrollLeft / (imageWidth * 3.5), 1);
            setShowOverlay(progress < 0.3);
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

    // Navigate left (previous) - for button
    const navigateLeft = useCallback(() => {
        navigateToImage(currentIndex - 1);
    }, [currentIndex, navigateToImage]);

    // Navigate right (next) - for button
    const navigateRight = useCallback(() => {
        navigateToImage(currentIndex + 1);
    }, [currentIndex, navigateToImage]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') {
                navigateLeft();
            } else if (e.key === 'ArrowRight') {
                navigateRight();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [navigateLeft, navigateRight]);

    // Sidebar toggle handlers
    const toggleSidebar = (key: keyof typeof sidebars) => {
        setSidebars((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    // Reservation handler
    const handleReservation = (e: React.MouseEvent) => {
        e.preventDefault();
        if (isAuthenticated && accessToken) {
            router.push(`/${locale}/reservation`);
        } else {
            setIsLoginModalOpen(true);
        }
    };

    const handleReservationForMenuButton = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsLoginModalOpen(true);
    };

    const handleLogin = () => {
        router.push(`/${locale}/login?redirect=/reservation`);
        setIsLoginModalOpen(false);
    };

    const handleRegister = () => {
        router.push(`/${locale}/register`);
        setIsLoginModalOpen(false);
    };

    const handleContinueWithoutLogin = () => {
        router.push(`/${locale}/reservation`);
        setIsLoginModalOpen(false);
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-golden-brown border-t-transparent rounded-full animate-spin" />
                    <p className="text-white/70 text-sm">
                        {t('loading') || 'Loading gallery...'}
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
                        {t('error') || 'Failed to load gallery'}
                    </p>
                </div>
            </div>
        );
    }

    // Empty state
    if (!galleryImages || galleryImages.length === 0) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center">
                <div className="text-center text-white">
                    <p className="text-xl">
                        {t('empty') || 'No images available'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black overflow-hidden select-none">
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
            {/* Welcome Overlay - Entdecke La Piazza */}
            <WelcomeOverlay
                visible={showOverlay}
                discoverText={t('discover')}
                restaurantName="Pinocchio"
            />

            {/* Horizontal Scroll Container */}
            <div
                ref={scrollContainerRef}
                className="absolute inset-0 flex items-center overflow-x-auto overflow-y-hidden scrollbar-hide touch-auto"
            >
                {galleryImages.map((image, index) => {
                    const imageWidth = getImageWidth(index);
                    return (
                        <div
                            key={image.id}
                            className="relative flex-shrink-0 h-screen"
                            style={{
                                width: `${imageWidth}vw`
                            }}
                        >
                            {/* Image */}
                            <div className="relative w-full h-full">
                                <Image
                                    src={image.imageUrl}
                                    alt={image.title || 'Gallery image'}
                                    fill
                                    sizes={`${imageWidth}vw`}
                                    priority={index < 3}
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Navigation Arrows */}
            {/* Left Arrow */}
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
                aria-label="Previous image"
            >
                <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7" />
            </button>

            {/* Right Arrow */}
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
                aria-label="Next image"
            >
                <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7" />
            </button>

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

            {/* Public Sidebar - For non-logged in users */}
            <PublicSidebar
                isOpen={sidebars.publicMenu}
                toggleSidebar={() => toggleSidebar('publicMenu')}
                onToggleDeliveryZonesModal={(e) => {
                    e?.preventDefault();
                    toggleSidebar('deliveryZones');
                }}
            />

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
