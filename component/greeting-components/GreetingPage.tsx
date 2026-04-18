'use client';

import { useState } from 'react';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { HiLocationMarker, HiOutlineShoppingBag } from 'react-icons/hi';
import { FaPhone } from 'react-icons/fa';
import restaurantImage from '@/public/assets/images/restaurant-photo.jpeg';
import LanguageSwitcher from '@/component/ui/LanguageSwitcher';
import TimesSidebar from '@/component/greeting-components/sidebars/TimesSidebar';
import DesktopLocationSidebar from '@/component/greeting-components/sidebars/DesktopLocationSidebar';
import LoginQuestion from '@/component/greeting-components/sidebars/LoginQuestion';
import UserMenuGreeting from '@/component/greeting-components/UserMenuGreeting';
import PublicSidebar from '@/component/layout-components/public-layout-component/PublicSidebar';
import { useCart } from '@/contexts/CartContext';
import { useScreenSize } from '@/hooks/useScreenSize';
import BottomNavigation from '@/component/greeting-components/BottomNavigation';
import { IoPerson } from 'react-icons/io5';
import MenuInGreeting from './sidebars/MenuInGreeting';
import DeliveryZonesModal from '@/component/order-components/DeliveryZonesModal';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function GreetingPage() {
    const t = useTranslations('greetingPage');
    const locale = useLocale();
    const router = useRouter();
    const { accessToken, isAuthenticated } = useAppAuth();
    const { cart, cartResponse } = useCart();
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

    const itemsCount = cartResponse?.itemCount || cart.itemCount;

    // Sidebar toggle handlers
    const toggleSidebar = (key: keyof typeof sidebars) => {
        setSidebars((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const closeSidebar = (key: keyof typeof sidebars) => {
        setSidebars((prev) => ({ ...prev, [key]: false }));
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

    return (
        <div className="relative h-[100dvh] overflow-hidden bg-gradient-to-t from-black/70 to-transparent">
            {/* Sidebars */}
            <DeliveryZonesModal
                isOpen={sidebars.deliveryZones}
                onClose={() => closeSidebar('deliveryZones')}
            />
            <TimesSidebar
                isOpen={sidebars.times}
                onToggleSidebar={() => toggleSidebar('times')}
            />
            <DesktopLocationSidebar
                isOpen={sidebars.location}
                onToggleSidebar={() => toggleSidebar('location')}
            />
            <MenuInGreeting
                isOpen={sidebars.menu}
                toggleMenu={() => toggleSidebar('menu')}
                onReservation={handleReservationForMenuButton}
                height={height}
                width={width}
            />
            <LoginQuestion
                onLogin={handleLogin}
                onRegister={handleRegister}
                onContinueWithoutLogin={handleContinueWithoutLogin}
                isOpen={isLoginModalOpen}
                onToggleSidebar={() => setIsLoginModalOpen(false)}
            />

            {/* User Menu - Always use mobile version on small screens or low height */}
            <UserMenuGreeting
                isOpen={sidebars.userMenu}
                toggleUserMenu={() => toggleSidebar('userMenu')}
                height={height}
                width={width}
                onToggleDeliveryZonesModal={(e) => {
                    e?.preventDefault();
                    toggleSidebar('deliveryZones');
                }}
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

            {/* Background Image */}
            <Image
                src={restaurantImage}
                alt={t('backgroundAlt')}
                fill
                className="object-cover"
                priority
                loading="eager"
                sizes="100vw"
                placeholder="blur"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-transparent z-10" />

            {/* Header Navigation */}
            <header className="absolute top-0 left-0 right-0 p-4 md:p-6 z-30">
                <nav className="flex justify-between items-center">
                    <div />
                    <div className="flex items-center gap-2 md:gap-4">
                        <LanguageSwitcher text="w-8 h-8 md:w-12 md:h-12 rounded-full border-3 border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors text-white font-bold" />

                        <button
                            type="button"
                            onClick={() => toggleSidebar('location')}
                            className="w-8 h-8 md:w-12 md:h-12 rounded-full border-3 border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors text-white"
                            aria-label={t('locationButton')}
                        >
                            <HiLocationMarker size={isMobile ? 18 : 25} />
                        </button>

                        {isMobile && (
                            <a
                                href="tel:+41123456789"
                                className="w-8 h-8 md:w-12 md:h-12 rounded-full border-3 border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors text-white"
                                aria-label={t('phoneButton')}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.location.href = 'tel:+41123456789';
                                }}
                            >
                                <FaPhone size={16} />
                            </a>
                        )}

                        <Link
                            href={`/${locale}/orders`}
                            className="relative w-8 h-8 md:w-12 md:h-12 rounded-full border-3 border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors text-white"
                            aria-label={t('cartButton')}
                        >
                            <HiOutlineShoppingBag size={isMobile ? 18 : 25} />
                            {itemsCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                                    {itemsCount}
                                </span>
                            )}
                        </Link>

                        {isAuthenticated && accessToken ? (
                            <button
                                onClick={() => toggleSidebar('userMenu')}
                                className="relative w-9 h-9 md:w-13 md:h-13 rounded-full flex items-center justify-center hover:bg-white hover:text-golden-brown transition-colors text-white bg-golden-brown"
                            >
                                <IoPerson size={isMobile ? 18 : 25} /> {}
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => toggleSidebar('publicMenu')}
                                className="relative w-8 h-8 md:w-12 md:h-12 rounded-full border-3 border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors text-white"
                                aria-label={t('login')}
                            >
                                <IoPerson size={isMobile ? 18 : 25} />
                            </button>
                        )}
                    </div>
                </nav>
            </header>

            {/* Main Content */}
            <div
                className={`absolute z-20 flex flex-col justify-center left-0 right-0 top-0 bottom-0 items-center text-center text-white px-4 md:px-8 pb-32 ${height < 900 ? 'md:pb-12 ' : 'md:pb-20'}`}
            >
                <div className={`mb-4 ${height < 900 ? 'md:mb-4' : 'md:mb-6'}`}>
                    <h1
                        className={`text-3xl sm:text-4xl ${height < 900 ? 'md:text-4xl lg:text-5xl' : 'md:text-5xl lg:text-6xl'} font-serif italic text-yellow-100 mb-2 md:mb-4 text-shadow-lg`}
                    >
                        {t('title1')}
                    </h1>
                    <h2
                        className={`text-3xl ${height < 900 ? 'md:text-3xl lg:text-4xl' : 'md:text-4xl lg:text-5xl'} font-serif italic text-yellow-100 text-shadow-lg tracking-widest uppercase`}
                    >
                        {t('title2')}
                    </h2>
                </div>

                <div
                    className={`max-w-lg md:max-w-2xl mb-4 ${height < 900 ? 'md:mb-4' : 'md:mb-8'}`}
                >
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed text-gray-200 font-medium italic text-shadow-[0_2px_2px_rgba(0,0,0,1)]">
                        {t('description')}
                    </p>
                </div>
            </div>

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
