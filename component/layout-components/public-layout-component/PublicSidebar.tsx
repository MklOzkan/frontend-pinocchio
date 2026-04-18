'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { IoClose, IoChevronDown } from 'react-icons/io5';
import { IoPerson } from 'react-icons/io5';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import {
    MdRestaurantMenu,
    MdEventSeat,
    MdPhoto,
    MdEmail,
    MdPolicy
} from 'react-icons/md';
import { FaHouseUser } from 'react-icons/fa6';
import { FaMapMarkedAlt } from 'react-icons/fa';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { publicMenuLinks } from '@/data/public-menu-links';
import MenuLanguageSwitcher from '@/component/ui/MenuLanguageSwitcher';

interface PublicSidebarProps {
    isOpen: boolean;
    toggleSidebar: (e: React.MouseEvent) => void;
    onToggleDeliveryZonesModal: (e: React.MouseEvent) => void;
}

const iconMap: Record<string, React.ReactNode> = {
    orders: <HiOutlineShoppingBag size={22} />,
    menu: <MdRestaurantMenu size={22} />,
    reservation: <MdEventSeat size={22} />,
    gallery: <MdPhoto size={22} />,
    contact: <MdEmail size={22} />,
    delivery: <FaMapMarkedAlt size={22} />,
    privacy: <MdPolicy size={22} />,
    about: <FaHouseUser size={22} />
};

// Dil isimleri
const languageNames: Record<string, string> = {
    en: 'English',
    de: 'Deutsch',
    it: 'Italiano'
};

export default function PublicSidebar({
    isOpen,
    toggleSidebar,
    onToggleDeliveryZonesModal
}: PublicSidebarProps) {
    const t = useTranslations();
    const locale = useLocale();
    const router = useRouter();
    const [isLanguageOpen, setIsLanguageOpen] = useState(false);

    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const handleNavigation = (e: React.MouseEvent, href: string) => {
        e.preventDefault();
        if (href === 'delivery') {
            toggleSidebar(e);
            onToggleDeliveryZonesModal(e);
        } else {
            toggleSidebar(e);
            router.push(`/${locale}${href}`);
        }
    };

    const handleLogin = (e: React.MouseEvent) => {
        e.preventDefault();
        toggleSidebar(e);
        router.push(`/${locale}/login`);
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-black/50 z-110 transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={toggleSidebar}
            />

            {/* Sidebar */}
            <aside
                className={`fixed top-2 w-80 sm:w-96 h-[calc(100dvh-20px)] bg-white transform ${
                    isOpen
                        ? 'translate-x-0 right-2'
                        : 'translate-x-full right-0'
                } transition-transform duration-300 ease-in-out z-110 rounded-xl overflow-hidden flex flex-col`}
            >
                {/* Header */}
                <div className="flex flex-row items-center justify-between w-full px-4 md:px-6 py-3 md:py-4 text-white bg-gray-600 rounded-t-xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                            <IoPerson size={24} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-sm md:text-base font-semibold">
                                {t('publicMenu.guest')}
                            </h2>
                            <p className="text-xs text-white/80">
                                {t('publicMenu.notLoggedIn')}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="p-2 hover:bg-white/20 rounded-full transition-colors"
                        aria-label="Close sidebar"
                    >
                        <IoClose size={24} />
                    </button>
                </div>

                {/* Menu Items */}
                <div className="flex-1 overflow-y-auto py-3 px-3 md:px-5">
                    <ul className="space-y-1">
                        {publicMenuLinks.map((link) => (
                            <li key={link.label}>
                                <button
                                    type="button"
                                    onClick={(e) =>
                                        handleNavigation(e, link.href)
                                    }
                                    className="w-full flex items-center gap-4 px-4 py-3 md:py-4 text-gray-700 hover:bg-light-brown hover:text-white rounded-xl transition-all duration-200 group"
                                >
                                    <span className="text-gray-500 group-hover:text-white transition-colors">
                                        {iconMap[link.icon]}
                                    </span>
                                    <span className="text-sm md:text-base font-medium">
                                        {t(`publicMenu.${link.label}`)}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>

                    {/* Language Dropdown Section */}
                    <div className="mt-6 px-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                            {t('publicMenu.language')}
                        </p>
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setIsLanguageOpen(!isLanguageOpen)
                                }
                                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200"
                            >
                                <span className="text-sm font-medium text-gray-700">
                                    {languageNames[locale]}
                                </span>
                                <IoChevronDown
                                    size={18}
                                    className={`text-gray-500 transition-transform duration-200 ${
                                        isLanguageOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>

                            {/* Dropdown Menu */}
                            <MenuLanguageSwitcher
                                isOpen={isLanguageOpen}
                                toggleMenu={() => setIsLanguageOpen(false)}
                            />
                        </div>
                    </div>
                </div>

                {/* Login Button */}
                <div className="px-4 md:px-6 py-4 md:py-6 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={handleLogin}
                        className="w-full rounded-xl bg-light-brown hover:bg-light-brown-hover transition-colors shadow-lg px-4 py-3 md:py-4 text-white font-medium flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform duration-200"
                    >
                        <IoPerson size={22} />
                        <span>{t('publicMenu.loginOrRegister')}</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
