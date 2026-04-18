import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import greetingLogo from '@/public/assets/images/b_logo.png';
import Link from "next/link";
import { HiOutlineMenu } from "react-icons/hi";
import { MdMenuBook, MdOutlineAccessTime } from "react-icons/md";
import { uploadService } from "@/services/uploadService";

// Unified Bottom Navigation Component
interface BottomNavigationProps {
    onOpenTimes: () => void;
    onOpenMenu: () => void;
    onReservation: (e: React.MouseEvent) => void;
    isMobile: boolean;
    width: number;
    height: number;
}

export default function BottomNavigation({
    onOpenTimes,
    onOpenMenu,
    onReservation,
    isMobile,
    width,
    height
}: BottomNavigationProps) {
    const locale = useLocale();
    const t = useTranslations('greetingPage');

    if(width === 0) {
        return null;
    }

    const isVerySmall = height < 500 && width < 640;

    if (isMobile) {
        return (
            <div
                className={`fixed bottom-0 left-0 right-0 z-40`}
            >
                <div className="relative w-full">

                    <div className="bg-black/40 pb-5">
                        <div className={`flex flex-col items-center justify-center px-4 ${isVerySmall ? 'py-2 pt-2 gap-2' : 'py-4 pt-5 gap-6'}`}>
                            {/* Buttons */}
                            <div className={`w-full flex justify-center items-center ${isVerySmall ? 'gap-4' : 'gap-8'}`}>
                                <button
                                    onClick={onReservation}
                                    className={`${isVerySmall ? 'w-24 py-1 text-[10px]' : 'w-28 300:min-w-30 py-2 text-xs'} text-center bg-transparent hover:bg-white hover:text-golden-brown whitespace-nowrap border-2 border-golden-brown hover:bg-golden-brown/90 text-white px-2 rounded-full transition-colors font-medium`}
                                >
                                    {t('reservation')}
                                </button>
                                <Link
                                    href={`/${locale}/orders`}
                                    className={`${isVerySmall ? 'w-24 py-1 text-[10px]' : 'w-28 300:min-w-30 py-2 text-xs'} text-center bg-golden-brown hover:bg-golden-brown/90 text-white px-2 rounded-full transition-colors font-medium`}
                                >
                                    {t('order')}
                                </Link>
                            </div>

                            {/* Navigation Icons */}
                            <div className={`flex items-center ${isVerySmall ? 'gap-2' : 'gap-4'}`}>
                                <button
                                    onClick={onOpenMenu}
                                    className="text-white hover:bg-white hover:text-black p-2 rounded-full transition-colors"
                                    aria-label={t('menuButton')}
                                >
                                    <HiOutlineMenu size={isVerySmall ? 16 : 20} />
                                </button>

                                <button
                                    onClick={onOpenTimes}
                                    className="text-white hover:bg-white hover:text-black p-2 rounded-full transition-colors"
                                    aria-label={t('timesButton')}
                                >
                                    <MdOutlineAccessTime size={isVerySmall ? 16 : 20} />
                                </button>

                                <a
                                    href={uploadService.getFileUrl(
                                        'MITTAGSMENUS'
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-white hover:bg-white hover:text-black p-2 rounded-full transition-colors"
                                    aria-label={t('menuLinkButton')}
                                >
                                    <MdMenuBook size={isVerySmall ? 16 : 20} />
                                </a>

                                <Link
                                    href={`/${locale}/menu`}
                                    className={`text-white hover:text-yellow-300 transition-colors font-medium ${isVerySmall ? 'text-xs' : 'text-sm'}`}
                                >
                                    {t('menuText')}
                                </Link>

                                <Link
                                    href={`/${locale}/gallery`}
                                    className={`text-white hover:text-yellow-300 transition-colors font-medium ${isVerySmall ? 'text-xs' : 'text-sm'}`}
                                >
                                    {t('galleryText')}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Desktop
    const isShortScreen = height < 900;

    return (
        <div
            className={`fixed ${isShortScreen ? 'bottom-2' : 'sm:bottom-4 md:bottom-8 xl:bottom-16'} left-0 right-0 z-40 transition-all duration-300`}
        >
            <div className="relative w-full left-1/2 max-w-full sm:max-w-2xl md:max-w-2xl lg:max-w-4xl transform -translate-x-1/2">
                <div className="bg-black/30 rounded-full 1100:rounded-full border-1 border-gray-700">
                    <div
                        className={`flex items-center justify-center ${isShortScreen ? 'py-1' : 'py-2'} px-4`}
                    >
                        <div className="flex items-center justify-between w-full gap-4">
                            {/* Left Navigation */}
                            <div
                                className={`flex items-center gap-1 ${isShortScreen ? 'md:gap-2' : 'md:gap-4'} 1100:gap-6 px-0 1100:px-8`}
                            >
                                <button
                                    onClick={onOpenMenu}
                                    className="text-white hover:bg-white hover:text-black transition-colors p-2 rounded-full"
                                    aria-label={t('menuButton')}
                                >
                                    <HiOutlineMenu
                                        size={20}
                                        className={`${isShortScreen ? 'w-5 h-5' : 'w-6 h-6'} 1100:w-8 1100:h-8`}
                                    />
                                </button>

                                <button
                                    onClick={onOpenTimes}
                                    className="text-white hover:bg-white hover:text-black transition-colors p-2 rounded-full"
                                    aria-label={t('timesButton')}
                                >
                                    <MdOutlineAccessTime
                                        size={25}
                                        className={`${isShortScreen ? 'w-5 h-5' : 'w-6 h-6'} 1100:w-8 1100:h-8`}
                                    />
                                </button>

                                <a
                                    href={uploadService.getFileUrl(
                                        'MITTAGSMENUS'
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-white hover:bg-white hover:text-black transition-colors p-2 rounded-full"
                                    aria-label={t('menuLinkButton')}
                                >
                                    <MdMenuBook
                                        size={25}
                                        className={`${isShortScreen ? 'w-5 h-5' : 'w-6 h-6'} 1100:w-8 1100:h-8`}
                                    />
                                </a>

                                <Link
                                    href={`/${locale}/menu`}
                                    className={`text-white hover:text-yellow-300 transition-colors font-medium ${isShortScreen ? 'text-xs' : 'text-sm'} 1100:text-xl`}
                                >
                                    {t('menuText')}
                                </Link>

                                <Link
                                    href={`/${locale}/gallery`}
                                    className={`text-white hover:text-yellow-300 transition-colors font-medium ${isShortScreen ? 'text-xs' : 'text-sm'} 1100:text-xl`}
                                >
                                    {t('galleryText')}
                                </Link>
                            </div>

                            {/* Right Buttons */}
                            <div
                                className={`flex text-center items-center ${isShortScreen ? 'gap-2 px-1' : 'gap-3 md:gap-4 px-2 700:px-8'}`}
                            >
                                <button
                                    onClick={onReservation}
                                    className={`${isShortScreen ? 'w-28 py-1.5 px-2' : 'w-32 py-2 px-3'} 900:w-50 bg-transparent hover:bg-white hover:text-golden-brown text-white font-medium 800:py-4 800:px-6 1100:px-10 1100:py-5 rounded-full transition-colors ${isShortScreen ? 'text-sm' : 'text-md'} custommd:text-xl whitespace-nowrap border-2 border-golden-brown`}
                                >
                                    {t('reservation')}
                                </button>

                                <Link
                                    href={`/${locale}/orders`}
                                    className={`${isShortScreen ? 'w-28 py-1.5 px-2' : 'w-32 py-2 px-3'} 900:w-50 bg-golden-brown hover:bg-white hover:text-golden-brown text-white font-medium 800:py-4 800:px-6 1100:px-10 1100:py-5 rounded-full transition-colors ${isShortScreen ? 'text-sm' : 'text-md'} custommd:text-xl whitespace-nowrap border-2 border-golden-brown hover:border-golden-brown`}
                                >
                                    {t('order')}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}