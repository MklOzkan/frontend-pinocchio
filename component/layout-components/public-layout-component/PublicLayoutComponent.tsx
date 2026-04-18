'use client';

import React, { MouseEvent, ReactNode, useEffect, useState } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobilHeader } from './MobilHeader';
import { MobileFooter } from './MobileFooter';
import DesktopLocationSidebar from '@/component/greeting-components/sidebars/DesktopLocationSidebar';
import { useScreenSize } from '@/hooks/useScreenSize';
import { usePathname } from 'next/navigation';
import UserMenu from './user-menu-desktop/UserMenu';
import PublicSidebar from './PublicSidebar';
import { useCart } from '@/contexts/CartContext';
import TimesSidebar from '@/component/greeting-components/sidebars/TimesSidebar';
import DeliveryZonesModal from '@/component/order-components/DeliveryZonesModal';
import { useAppAuth } from '@/hooks/useAppAuth';

interface PublicLayoutProps {
    children: ReactNode;
}

export const PublicLayoutComponent = ({ children }: PublicLayoutProps) => {
    const [isLocationOpen, setLocationOpen] = useState(false);
    const [isUserMenuOpen, setUserMenuOpen] = useState(false);
    const [isPublicSidebarOpen, setPublicSidebarOpen] = useState(false);
    const [isTimesOpen, setTimesOpen] = useState(false);
    const [isDeliveryZonesModalOpen, setIsDeliveryZonesModalOpen] =
        useState(false);
    const { width, isMobile } = useScreenSize({ mobile: 1024 });
    const pathname = usePathname();
    const isLoginPage = pathname.includes('login');
    const isRegisterPage = pathname.includes('register');
    const isOrdersPage = pathname.includes('/orders');
    const isUserDashboardPage = pathname.includes(
        '/service/dashboard/user-dashboard'
    );
    const [padding, setPadding] = useState('pt-35');
    const [cartItemsCount, setCartItemsCount] = useState(0);
    const { cart, cartResponse } = useCart();
    const { accessToken, isAuthenticated } = useAppAuth();

    const toggleLocation = (e: MouseEvent) => {
        e.preventDefault();
        setLocationOpen(!isLocationOpen);
    };

    const toggleUserMenu = (e: MouseEvent) => {
        e.preventDefault();
        // If user is logged in, open user menu; otherwise open public sidebar
        if (isAuthenticated && accessToken) {
            setUserMenuOpen(!isUserMenuOpen);
        } else {
            setPublicSidebarOpen(!isPublicSidebarOpen);
        }
    };

    const togglePublicSidebar = (e: MouseEvent) => {
        e.preventDefault();
        setPublicSidebarOpen(!isPublicSidebarOpen);
    };

    const toggleTimesSidebar = (e: MouseEvent) => {
        e.preventDefault();
        setTimesOpen(!isTimesOpen);
    };

    const toggleDeliveryZonesModal = (e: MouseEvent) => {
        e.preventDefault();
        setIsDeliveryZonesModalOpen(!isDeliveryZonesModalOpen);
    };

    useEffect(() => {
        if (isAuthenticated && accessToken) {
            const totalItems =
                cartResponse?.itemCount ||
                cartResponse?.items?.reduce(
                    (total, item) => total + item.quantity,
                    0
                );
            setCartItemsCount(totalItems || 0);
        } else {
            const totalItems =
                cart?.itemCount ||
                cart?.items?.reduce((total, item) => total + item.quantity, 0);
            setCartItemsCount(totalItems || 0);
        }
    }, [accessToken, cart, cartResponse, isAuthenticated]);

    useEffect(() => {
        if (isMobile && (isLoginPage || isRegisterPage)) {
            setPadding('pt-25');
        } else {
            setPadding('pt-35');
        }
    }, [isMobile, isLoginPage, isRegisterPage]);

    const renderComponent = () => {
        if (width === 0) {
            return null; // or a loading spinner
        }
        if (isMobile) {
            return (
                <>
                    <MobilHeader
                        onToggleSidebar={toggleLocation}
                        toggleUserMenu={toggleUserMenu}
                        itemsCount={cartItemsCount}
                    />
                    <main
                        className={`${isOrdersPage ? '' : padding} flex-1 w-full`}
                    >
                        {children}
                    </main>
                    <div
                        className={
                            isOrdersPage
                                ? ''
                                : isUserDashboardPage
                                  ? 'z-50'
                                  : ''
                        }
                    >
                        <MobileFooter onToggleSidebar={toggleTimesSidebar} />
                    </div>
                </>
            );
        }

        return (
            <>
                <div
                    className={
                        isOrdersPage
                            ? 'lg:pr-100'
                            : isUserDashboardPage
                              ? 'z-50'
                              : ''
                    }
                >
                    <Header
                        onToggleSidebar={toggleLocation}
                        toggleUserMenu={toggleUserMenu}
                        itemsCount={cartItemsCount}
                    />
                </div>

                <main
                    className={`flex-1 w-full px-4 custommd:px-0 xl:w-[95%] 3xl:w-[90%] mx-auto h-fulll ${isOrdersPage ? '' : 'overflow-x-hidden pt-30'}`}
                >
                    {children}
                </main>
                {/* Footer wrapper - adds right padding on orders page to align with cart */}
                <div
                    className={
                        isOrdersPage
                            ? 'lg:pr-100'
                            : isUserDashboardPage
                              ? 'z-50'
                              : ''
                    }
                >
                    <Footer onToggleSidebar={toggleTimesSidebar} />
                </div>
            </>
        );
    };
    return (
        <main
            className={`flex flex-col min-h-[100dvh] bg-white ${isOrdersPage ? '' : 'overflow-x-hidden'}`}
        >
            <TimesSidebar
                isOpen={isTimesOpen}
                onToggleSidebar={toggleTimesSidebar}
            />
            <DesktopLocationSidebar
                isOpen={isLocationOpen}
                onToggleSidebar={toggleLocation}
            />
            <UserMenu
                isOpen={isUserMenuOpen}
                toggleUserMenu={toggleUserMenu}
                isMobile={isMobile}
                onToggleDeliveryZonesModal={toggleDeliveryZonesModal}
            />
            <PublicSidebar
                isOpen={isPublicSidebarOpen}
                toggleSidebar={togglePublicSidebar}
                onToggleDeliveryZonesModal={toggleDeliveryZonesModal}
            />
            <DeliveryZonesModal
                isOpen={isDeliveryZonesModalOpen}
                onClose={() => setIsDeliveryZonesModalOpen(false)}
            />

            {renderComponent()}
        </main>
    );
};
