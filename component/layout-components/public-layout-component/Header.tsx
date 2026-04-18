import { MouseEvent, useEffect, useState } from 'react';
import LanguageSwitcher from '@/component/ui/LanguageSwitcher';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { SlLocationPin } from 'react-icons/sl';
import { FaSearch } from 'react-icons/fa';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { IoHome, IoPerson } from 'react-icons/io5';
import logo from '@/public/assets/images/logo.png';
import { RegisterHeader } from '@/component/ui/RegisterButton';
import MenuButton from './user-menu-desktop/MenuBotton';
import { useSearch } from '@/contexts/SearchContext';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useAppAuth } from '@/hooks/useAppAuth';

interface SidebarProps {
    onToggleSidebar: (e: MouseEvent) => void;
    toggleUserMenu: (e: MouseEvent) => void;
    itemsCount: number;
}

export const Header = ({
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
    const isRegisterPage = pathname.includes('register');
    const isHomePage = pathname === `/${locale}/`;
    const showSearchBar = !isLoginPage || isRegisterPage;
    const [mounted, setMounted] = useState(false);
    const isOrdersPage = pathname.includes('/orders');
    const isReservationPage = pathname.includes('/reservation');
    const {
        searchQuery,
        updateIncludeDescription,
        updateSearchQuery,
        updateMaxPrice,
        updateMinPrice
    } = useSearch();
    const { height } = useScreenSize();

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSearchQueryChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        updateSearchQuery(e.target.value);
    };
    const handleIncludeDescriptionChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        updateIncludeDescription(e.target.checked);
    };
    const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value ? parseFloat(e.target.value) : null;
        updateMinPrice(value);
    };
    const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value ? parseFloat(e.target.value) : null;
        updateMaxPrice(value);
    };

    return (
        <header
            className={`w-full ${height < 700 ? 'h-14' : 'h-20 lg:h-24'} flex items-center justify-center bg-white shadow-sm border-b border-gray-100 top-0 ${isOrdersPage || isReservationPage ? 'relative' : 'fixed z-50'}`}
        >
            <div
                className={`flex justify-between items-center lg:w-[90%] 2xl:w-[85%] px-6 ${height < 700 ? 'py-1' : 'py-4'} lg:px-0 lg:py-0 w-full max-w-17xl`}
            >
                {/* Logo */}
                <Link
                    href={`/${locale}/`}
                    aria-label="Go to home page"
                    className="flex items-center justify-center relative flex-shrink-0"
                >
                    <div
                        className={`${height < 700 ? 'w-[120px] h-7' : 'w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] h-8 sm:h-9 md:h-10 lg:h-12'} relative`}
                    >
                        <Image
                            src={logo}
                            alt="Pinocchio Logo"
                            fill
                            sizes="(max-width: 640px) 140px, (max-width: 768px) 160px, (max-width: 1024px) 180px, 200px"
                            className="object-contain"
                            priority
                        />
                    </div>
                </Link>

                {/* Right side - Search Bar and Action Icons */}
                <div className="flex items-center gap-3 lg:gap-4">
                    {/* Home Icon - Only show when not on home page */}
                    {!isHomePage && (
                        <Link
                            href={`/`}
                            className="min-w-9 h-9 lg:min-w-10 lg:h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-light-brown hover:border-3 transition-colors transition-all ease-in-out duration-200 text-gray-600 hover:text-light-brown"
                            aria-label="Home"
                        >
                            <IoHome size={18} />
                        </Link>
                    )}

                    {/* Location Icon */}
                    <button
                        type="button"
                        onClick={onToggleSidebar}
                        className="min-w-9 h-9 lg:min-w-10 lg:h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-light-brown hover:border-3  text-gray-600 hover:text-light-brown transition-colors transition-all ease-in-out duration-200"
                        aria-label="Location"
                    >
                        <SlLocationPin size={18} />
                    </button>

                    {/* Language Switcher */}
                    <div className="">
                        <LanguageSwitcher />
                    </div>

                    {/* Shopping Basket */}
                    {isOrdersPage ? null : (
                        <Link
                            href={`/orders`}
                            className="relative min-w-9 h-9 lg:min-w-10 lg:h-10 rounded-full border border-gray-300 flex items-center justify-center hover:border-light-brown hover:border-3 transition-all ease-in-out duration-200 text-gray-600 hover:text-light-brown transition-colors"
                            aria-label="Shopping Basket"
                        >
                            <HiOutlineShoppingBag size={18} />

                            <span
                                className={`absolute bottom-0 right-2 inline-flex items-center justify-center p-1 text-[10px] font-bold leading-none ${
                                    itemsCount > 0
                                        ? 'text-red-100 bg-red-600'
                                        : 'text-gray-400 bg-gray-200'
                                } rounded-full transform translate-x-1/2`}
                            >
                                {itemsCount || 0}
                            </span>
                        </Link>
                    )}

                    {/* User Account */}
                    {isAuthenticated && customerId ? (
                        <MenuButton toggleUserMenu={toggleUserMenu} />
                    ) : currentUrl !== 'login' ? (
                        <button
                            type="button"
                            title={t('login')}
                            onClick={toggleUserMenu}
                            className="relative min-w-9 h-9 lg:min-w-10 lg:h-10 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:border-light-brown hover:border-3 transition-all ease-in-out duration-200 transition-colors text-gray-600 hover:text-light-brown"
                        >
                            <IoPerson size={25} />
                        </button>
                    ) : (
                        <RegisterHeader />
                    )}
                </div>
            </div>
        </header>
    );
};
