'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import logo from '@/public/assets/images/logo.png';
import {
    FaFacebook,
    FaInstagram,
    FaYoutube
} from 'react-icons/fa';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';

export const MobileFooter = ({
    onToggleSidebar
}: {
    onToggleSidebar: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) => {
    const t = useTranslations('footer');
    const locale = useLocale();
    const { info } = useRestaurantInfo();

    return (
        <footer className="bg-footer-bg text-burnt-umber w-full overflow-x-hidden">
            <div className="px-8 py-8 pb-10 w-full max-w-full">
                {/* Mobile Layout (< 1024px) */}
                <div className="block lg:hidden w-full flex justify-between items-center flex-col sm:flex-row">
                    {/* Top row - Logo and company info */}
                    <div className="flex justify-center items-center text-center mb-4 gap-10">
                        <div className="mb-2">
                            <Image
                                src={logo}
                                alt="Pinocchio Logo"
                                width={120}
                                height={12}
                                className="object-contain"
                            />
                        </div>
                    </div>

                    {/* Middle row - Quick links */}
                    <div className="flex flex-wrap justify-center gap-4 mb-4 text-sm">
                        <button
                            onClick={onToggleSidebar}
                            className=" hover:text-burnt-umber-hover transition-colors"
                        >
                            {t('openingTimes')}
                        </button>
                        <Link
                            href={`/${locale}/contact`}
                            className=" hover:text-burnt-umber-hover transition-colors"
                        >
                            {t('contact')}
                        </Link>
                        <Link
                            href={`/${locale}/privacy-policy`}
                            className=" hover:text-burnt-umber-hover transition-colors"
                        >
                            {t('privacyPolicy')}
                        </Link>
                        <Link
                            href={`/${locale}/orders`}
                            className=" hover:text-burnt-umber-hover transition-colors"
                        >
                            {t('order')}
                        </Link>
                    </div>

                    {/* Social Media */}
                    <div className="flex items-center justify-center gap-4">
                        {info.facebookLink && (
                            <Link
                                href={info.facebookLink}
                                className="p-2 rounded-full border border-burnt-umber/30 hover:bg-burnt-umber hover:text-white transition-all duration-300"
                                aria-label="Facebook"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <FaFacebook size={16} />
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
                                <FaInstagram size={16} />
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
                                <FaYoutube size={16} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
};
