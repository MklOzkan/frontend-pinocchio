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

    if (isMobile) {
        return (
            <div
                className={`absolute bottom-0 left-0 right-0 z-40`}
            >
                <div className="relative w-full">
                    {/* Logo - Clickable to home */}
                    <Link
                        href={`/${locale}`}
                        className="absolute left-1/2 transform -translate-x-1/2 -top-3 400:-top-8 z-50 h-16 w-16 400:h-20 400:w-20 transition-transform hover:scale-105"
                    >
                        <Image
                            src={greetingLogo}
                            alt="Logo"
                            fill
                            sizes="10vw"
                            className="object-contain w-auto h-auto"
                        />
                    </Link>

                    <div className="bg-black/40 pb-5">
                        <div className="flex flex-col items-center justify-center py-4 px-4 pt-5 gap-6">
                            {/* Buttons */}
                            <div className="w-full flex justify-center items-center gap-8">
                                <button
                                    onClick={onReservation}
                                    className="w-28 300:min-w-30 text-center  bg-transparent hover:bg-white hover:text-golden-brown whitespace-nowrap border-2 border-golden-brown hover:bg-golden-brown/90 text-white py-2 px-2 rounded-full transition-colors text-xs font-medium"
                                >
                                    {t('reservation')}
                                </button>
                                <div className="w-full" />
                                <Link
                                    href={`/${locale}/orders`}
                                    className="w-28 300:min-w-30 text-center bg-golden-brown hover:bg-golden-brown/90 text-white py-2 px-2 rounded-full transition-colors text-xs font-medium"
                                >
                                    {t('order')}
                                </Link>
                            </div>

                            {/* Navigation Icons */}
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={onOpenMenu}
                                    className="text-white hover:bg-white hover:text-black p-2 rounded-full transition-colors"
                                    aria-label={t('menuButton')}
                                >
                                    <HiOutlineMenu size={20} />
                                </button>

                                <button
                                    onClick={onOpenTimes}
                                    className="text-white hover:bg-white hover:text-black p-2 rounded-full transition-colors"
                                    aria-label={t('timesButton')}
                                >
                                    <MdOutlineAccessTime size={20} />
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
                                    <MdMenuBook size={20} />
                                </a>

                                <Link
                                    href={`/${locale}/menu`}
                                    className="text-white hover:text-yellow-300 transition-colors font-medium text-sm"
                                >
                                    {t('menuText')}
                                </Link>

                                <Link
                                    href={`/${locale}/gallery`}
                                    className="text-white hover:text-yellow-300 transition-colors font-medium text-sm"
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
            className={`absolute ${isShortScreen ? 'bottom-2' : 'bottom-16'} left-0 right-0 z-40`}
        >
            <div className="relative w-full 1100:w-[95%] customlg:w-[85%] customxl:w-[75%] custom2xl:w-[65%] left-1/2 transform -translate-x-1/2">
                <div className="bg-black/30 rounded-none 1100:rounded-full border-1 border-gray-700">
                    <div className={`flex items-center justify-center ${isShortScreen ? 'py-1' : 'py-2'} px-4`}>
                        <div className="flex items-center justify-between w-full">
                            {/* Left Navigation */}
                            <div className={`flex items-center gap-1 ${isShortScreen ? 'md:gap-2' : 'md:gap-4'} 1100:gap-6 px-0 1100:px-8`}>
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

                            {/* Logo - Clickable to home */}
                            <Link
                                href={`/${locale}`}
                                className={`relative flex ${isShortScreen ? '-top-6 800:-top-8' : '-top-8 800:-top-12'} z-40 h-16 w-16 400:h-20 400:w-20 ${isShortScreen ? '800:h-22 800:w-22' : '800:h-30 800:w-30'} transition-transform hover:scale-105`}
                            >
                                <Image
                                    src={greetingLogo}
                                    alt="Logo"
                                    fill
                                    sizes="10vw"
                                    className="object-contain w-auto h-auto"
                                />
                            </Link>

                            {/* Right Buttons */}
                            <div className={`flex text-center items-center ${isShortScreen ? 'gap-2 px-1' : 'gap-3 md:gap-4 px-2 700:px-8'}`}>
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