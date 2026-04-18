'use client';

import React from 'react';
import { IoIosArrowForward } from 'react-icons/io';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

interface AnimatedMenuItemProps {
    toggleUserMenu?: (e: React.MouseEvent) => void;
    onReservation?: (e: React.MouseEvent) => void;
    href: string;
    children: React.ReactNode;
    variant?: 'slide' | 'fade' | 'scale' | 'bounce';
    onToggleDeliveryZonesModal?: (e: React.MouseEvent) => void;
}

export const AnimatedMenuItem: React.FC<AnimatedMenuItemProps> = ({
    toggleUserMenu,
    onReservation,
    href,
    children,
    variant = 'slide',
    onToggleDeliveryZonesModal
}) => {
    const router = useRouter();
    const locale = useLocale();
    const { accessToken, isAuthenticated, status } = useAppAuth();

    const variantClasses = {
        slide: 'w-0 group-hover:w-full h-full group-hover:h-full transition-all duration-500 ease-in-out text-white',
        fade: 'w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-300',
        scale: 'w-full h-full transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left',
        bounce: 'w-0 group-hover:w-full h-full group-hover:h-full transition-all duration-500 ease-bounce'
    };

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        // Add locale prefix to href
        if (href === '/service/reservation') {
            if (toggleUserMenu) {
                toggleUserMenu(e);
            }
            if (status === 'authenticated' && isAuthenticated && accessToken) {
                router.push(`/${locale}${href}`);
                return;
            }
            if (onReservation) {
                onReservation(e);
            }
            return;
        } else {
            if (href === 'delivery') {
                if (toggleUserMenu) {
                    toggleUserMenu(e);
                }
                // Delay modal opening to allow menu close animation
                if (onToggleDeliveryZonesModal) {
                    setTimeout(() => {
                        onToggleDeliveryZonesModal(e);
                    }, 300);
                }
                return;
            }
            if (toggleUserMenu) {
                toggleUserMenu(e);
            }
            const fullPath = `/${locale}${href}`;
            router.push(fullPath);
        }
    };

    return (
        <li className="w-full group relative overflow-hidden">
            <button
                onClick={(e) => {
                    handleClick(e);
                }}
                className="w-full block shadow-md py-1 text-md text-gray-700 relative transition-colors duration-200 group-hover:text-white hover:text-white text-left"
            >
                {/* Animated background highlight */}
                <span
                    className={`absolute left-0 top-0 bg-light-brown z-0 rounded-lg ${variantClasses[variant]}`}
                ></span>
                <div className="flex w-full items-center justify-between text-md relative z-10 group-hover:text-white hover:text-white shadow-md py-2 md:py-3 px-2">
                    <span className="group-hover:text-white hover:text-white">
                        {children}
                    </span>
                    <span className="text-md group-hover:text-white hover:text-white">
                        <IoIosArrowForward size={20} />
                    </span>
                </div>
            </button>
        </li>
    );
};
