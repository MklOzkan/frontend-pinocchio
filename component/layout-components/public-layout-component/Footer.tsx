import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';
import logo from '@/public/assets/images/logo.png';
import Image from 'next/image';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';
import { usePathname } from 'next/navigation';

export const Footer = ({
    onToggleSidebar
}: {
    onToggleSidebar: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) => {
    const t = useTranslations('footer');
    const locale = useLocale();
    const { width } = useScreenSize();
    const pathname = usePathname();
    const { info, hasInfo } = useRestaurantInfo();

    const isServicePage = pathname.includes('/service/dashboard');

    return (
        <footer className="p-10 bg-footer-bg text-burnt-umber w-full px-4 m-auto pb-10">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 lg:gap-0 px-4 max-w-7xl mx-auto">
                {/* Left section - Logo and company info */}
                <div className="flex flex-col xl:flex-row items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <Image
                            src={logo}
                            alt="Pinocchio Logo"
                            width={width < 1024 ? 80 : 200}
                            height={width < 1024 ? 12 : 16}
                            className="object-contain"
                        />
                    </div>
                </div>
                <div className="flex flex-wrap justify-center gap-6 text-sm text-burnt-umber hover:text-burnt-umber-hover transition-colors">
                    <button
                        onClick={onToggleSidebar}
                        className="hover:text-burnt-umber transition-colors"
                    >
                        {t('openingTimes')}
                    </button>
                    <Link
                        href={`/${locale}/contact`}
                        className="hover:text-burnt-umber transition-colors"
                    >
                        {t('contact')}
                    </Link>
                    <Link
                        href={`/${locale}/privacy-policy`}
                        className="hover:text-burnt-umber transition-colors"
                    >
                        {t('privacyPolicy')}
                    </Link>
                    <Link
                        href={`/${locale}/orders`}
                        className="hover:text-burnt-umber transition-colors"
                    >
                        {t('order')}
                    </Link>
                </div>
                {/* Social Media - hidden on service/dashboard pages */}
                {!isServicePage && hasInfo && (
                    <div className="flex items-center gap-3">
                        {info.facebookLink && (
                            <Link
                                href={info.facebookLink}
                                className="p-2 rounded-full border border-burnt-umber/30 hover:bg-burnt-umber hover:text-white transition-all duration-300"
                                aria-label="Facebook"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <FaFacebook size={18} />
                            </Link>
                        )}
                        {info.instagramLink && (
                            <Link
                                href={info.instagramLink}
                                className="p-2 rounded-full border border-burnt-umber/30 hover:bg-burnt-umber hover:text-white transition-all duration-300"
                                aria-label="Instagram"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <FaInstagram size={18} />
                            </Link>
                        )}
                        {info.youtubeLink && (
                            <Link
                                href={info.youtubeLink}
                                className="p-2 rounded-full border border-burnt-umber/30 hover:bg-burnt-umber hover:text-white transition-all duration-300"
                                aria-label="YouTube"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <FaYoutube size={18} />
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </footer>
    );
};
