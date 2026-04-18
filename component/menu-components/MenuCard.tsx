'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { UploadFile } from '@/types/upload-types';
import { uploadService } from '@/services/uploadService';
import karte from '/public/assets/images/karte.png';
import '@/styles/components/menuCard.module.scss'

interface MenuCardProps {
    file: UploadFile;
    index: number;
    priority?: boolean;
}

const getMenuTranslationKey = (name: string): string => {
    const normalizedName = name.toLowerCase().trim();

    if (normalizedName.includes('speisekarte')) return 'speisekarte';
    if (normalizedName.includes('mittagsmen')) return 'mittagsmenu';
    if (normalizedName.includes('monatshit')) return 'monatshits';
    if (normalizedName.includes('weinkarte')) return 'weinkarte';
    if (normalizedName.includes('hausgemacht')) return 'hausgemachtes';

    return 'menu';
};

const MenuCard: React.FC<MenuCardProps> = ({
    file,
    index,
    priority = false
}) => {
    const t = useTranslations('menuPage');
    const [isDownloading, setIsDownloading] = useState(false);

    const translationKey = getMenuTranslationKey(file.name);
    const displayName = t(`cards.${translationKey}`);

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            const url = await uploadService.getFileUrl(file.name);
            console.log('Opening URL:', url);
            if (!url) {
                throw new Error('File URL is invalid');
            }

            // Create a temporary anchor element to trigger navigation
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Failed to open PDF:', error);
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <article
            className={`menu-card menu-card-delay-${index} group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-md border border-gray-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-2 cursor-pointer max-w-[240px] sm:max-w-[300px] w-full`}
            onClick={handleDownload}
        >
            <div className="relative aspect-[3/4] overflow-hidden bg-gray-50">
                <Image
                    src={karte}
                    alt={displayName}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 50vw"
                    priority={priority}
                    className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-x-0 bottom-[21%] flex justify-center">
                    <span className="px-4 lg:px-2 py-1.5 border border-gray-700 rounded-full text-xs lg:text-sm font-medium text-gray-800 shadow-sm">
                        {displayName}
                    </span>
                </div>

                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                    <div className="">
                        {isDownloading ? (
                            <Loader2 className="w-6 h-6 text-burnt-umber animate-spin" />
                        ) : (
                            ''
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
};

export default MenuCard;
