import React from 'react';
import LanguageSwitcher from '@/component/ui/LanguageSwitcher';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { SlLocationPin } from 'react-icons/sl';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { IoPerson } from 'react-icons/io5';
import logo from '@/public/assets/images/logo.png';
import { RegisterHeader } from '@/component/ui/RegisterButton';
import MobileMenuButton from './user-menu-mobile/MobileMenuBotton';
import { useMobileCart } from '@/contexts/MobileCartContext';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useAppAuth } from '@/hooks/useAppAuth';

interface SidebarProps {
    onToggleSidebar: (e: React.MouseEvent) => void;
    toggleUserMenu: (e: React.MouseEvent) => void;
    itemsCount: number;
}

export const MobilHeader = ({
    onToggleSidebar,
    toggleUserMenu,
    itemsCount
}: SidebarProps) => {
    const { customerId, isAuthenticated } = useAppAuth();
    const pathname = usePathname();
    const t = useTranslations();
    const locale = useLocale();
    const currentUrl = pathname.split('/')[3];
    const isLoginPage = pathname.includes('login');
    const { toggleMobileCart } = useMobileCart();
    const isOrdersPage = pathname.includes('/orders');
    const router = useRouter();
    const { height, width } = useScreenSize();
    const isShortDesktop = height < 700 && width >= 768;

    const handleCartClick = () => {
        if (isOrdersPage) {
            toggleMobileCart();
        } else {
            router.push(`/${locale}/orders`);
            toggleMobileCart();
        }
    };

    return (
        <>
            <header
                className={`w-full bg-white shadow-md top-0  ${isOrdersPage ? 'relative' : 'fixed z-50'}`}
            >
                <div
                    className={`px-2 w-full mx-auto ${isShortDesktop ? 'py-1 mt-1' : 'py-2 mt-3'}`}
                >
                    {/* Mobile Layout (< 600px) */}
                    <div className="block lg:hidden flex flex-col">
                        {/* Top row - Logo and essential buttons */}
                        <div
                            className={`flex items-center justify-between w-full ${isShortDesktop ? 'mb-1' : 'mb-3'}`}
                        >
                            <Link
                                href={`/${locale}/`}
                                className={`flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md hover:bg-gray-50 transition-colors min-w-[120px] flex items-center relative z-10 ${isShortDesktop ? 'p-1 min-h-[36px]' : 'p-2 min-h-[44px]'}`}
                                aria-label="Go to home page"
                            >
                                <Image
                                    src={logo}
                                    alt="Logo"
                                    width={110}
                                    height={16}
                                    style={{ width: 'auto', height: 'auto' }}
                                    className="object-contain pointer-events-none"
                                />
                            </Link>

                            <div className="flex items-center gap-0 customxs:gap-2">
                                <div
                                    className={`flex w-full space-x-2 justify-center ${isShortDesktop ? 'p-1' : 'p-4'}`}
                                >
                                    <button
                                        type="button"
                                        onClick={onToggleSidebar}
                                        className="min-w-8 h-8 xs:min-w-10 xs:h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-burnt-umber hover:border-3  text-gray-600 hover:text-burnt-umber transition-colors transition-all ease-in-out duration-200"
                                        aria-label="Location"
                                    >
                                        <SlLocationPin size={18} />
                                    </button>

                                    {/* Language Switcher */}
                                    <div className="">
                                        <LanguageSwitcher />
                                    </div>

                                    {/* Shopping Basket */}
                                    <button
                                        type="button"
                                        onClick={handleCartClick}
                                        className="relative min-w-8 h-8 xs:min-w-10 xs:h-10 lg:min-w-10 lg:h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-burnt-umber hover:border-3  text-gray-600 hover:text-burnt-umber transition-colors transition-all ease-in-out duration-200"
                                        aria-label="Shopping Basket"
                                    >
                                        <HiOutlineShoppingBag size={18} />
                                        <span
                                            className={`absolute bottom-0 right-2 inline-flex items-center justify-center p-1 text-[8px] font-bold leading-none ${
                                                itemsCount > 0
                                                    ? 'text-red-100 bg-red-600'
                                                    : 'text-gray-400 bg-gray-200'
                                            } rounded-full transform translate-x-1/2`}
                                        >
                                            {itemsCount || 0}
                                        </span>
                                    </button>
                                    {isAuthenticated && customerId ? (
                                        <MobileMenuButton
                                            toggleUserMenu={toggleUserMenu}
                                        />
                                    ) : currentUrl !== 'login' ? (
                                        <button
                                            type="button"
                                            title={t('login')}
                                            onClick={toggleUserMenu}
                                            className="relative min-w-8 h-8 xs:min-w-10 xs:h-10 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:border-burnt-umber hover:border-3 transition-all ease-in-out duration-200 transition-colors text-gray-600 hover:text-burnt-umber"
                                        >
                                            <IoPerson size={20} />
                                        </button>
                                    ) : (
                                        <RegisterHeader />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
};
