'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { IoClose } from 'react-icons/io5';
import { useTranslations } from 'next-intl';
import { advertisementService } from '@/services/advertisementService';
import { Advertisement } from '@/types/advertisement-types';

function getTodayKey(adId: number): string {
    const today = new Date().toISOString().split('T')[0];
    return `pinocchio_ad_shown_${adId}_${today}`;
}

function isShownToday(adId: number): boolean {
    try {
        return localStorage.getItem(getTodayKey(adId)) === '1';
    } catch {
        return false;
    }
}

function markShownToday(adId: number): void {
    try {
        localStorage.setItem(getTodayKey(adId), '1');
    } catch {
        // localStorage erişimi yoksa sessizce devam et
    }
}

export default function AdvertisementOverlay() {
    const t = useTranslations('advertisement');
    const params = useParams();
    const locale = (params?.locale as string) || 'de';

    const { data: ads } = useQuery({
        queryKey: ['advertisements'],
        queryFn: advertisementService.getActive,
        staleTime: 5 * 60 * 1000,
    });

    const [queue, setQueue] = useState<Advertisement[]>([]);
    const [current, setCurrent] = useState<Advertisement | null>(null);
    const [visible, setVisible] = useState(false);

    // Aktif reklamlardan bugün gösterilmemiş olanları queue'ya al
    useEffect(() => {
        if (!ads) return;
        const unseen = ads.filter((ad) => !isShownToday(ad.id));
        setQueue(unseen);
    }, [ads]);

    // Queue'dan ilk reklamı göster
    useEffect(() => {
        if (queue.length > 0 && !current) {
            setCurrent(queue[0]);
            setVisible(true);
        }
    }, [queue, current]);

    const handleClose = useCallback(() => {
        if (!current) return;
        markShownToday(current.id);
        setVisible(false);

        // Animasyon bitince sonraki reklamı kontrol et
        setTimeout(() => {
            setCurrent(null);
            setQueue((prev) => {
                const remaining = prev.slice(1);
                return remaining;
            });
        }, 300);
    }, [current]);

    if (!current) return null;

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    key={`ad-overlay-${current.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm"
                >
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="relative w-full h-full max-w-3xl max-h-[90vh] mx-4 my-4 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                    >
                        {/* Kapatma butonu */}
                        <button
                            onClick={handleClose}
                            aria-label={t('close')}
                            className="absolute top-4 right-4 z-10 flex items-center justify-center w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full transition-colors duration-200"
                        >
                            <IoClose className="w-6 h-6 text-white" />
                        </button>

                        {/* Resim alanı */}
                        <div className="relative flex-1 bg-black min-h-0">
                            {current.image ? (
                                <Image
                                    src={current.image}
                                    alt={current.title}
                                    fill
                                    className="object-contain"
                                    priority
                                    sizes="(max-width: 768px) 100vw, 768px"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-900">
                                    <span className="text-gray-500 text-sm">
                                        {current.title}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Alt bilgi ve CTA */}
                        <div className="relative bg-gradient-to-t from-black via-black/90 to-black/60 px-6 pt-8 pb-6 flex flex-col gap-3">
                            <h2 className="text-white font-bold text-xl sm:text-2xl leading-tight">
                                {current.title}
                            </h2>
                            {current.description && (
                                <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                                    {current.description}
                                </p>
                            )}
                            <Link
                                href={`/${locale}/service/reservation`}
                                onClick={handleClose}
                                className="mt-2 inline-flex items-center justify-center px-6 py-3 bg-light-brown hover:bg-burnt-umber text-white font-semibold rounded-xl transition-colors duration-200 text-sm sm:text-base"
                            >
                                {t('makeReservation')}
                            </Link>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
