'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import greetingLogo from '@/public/assets/images/b_logo.png';
import okImage from '@/public/assets/images/completed-order-image.png';
import Image from 'next/image';
import { ReservationResponse } from '@/types/reservation-types';
import { useLoading } from '@/contexts/LoadingContext';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function ReservationCompletedPage() {
    const router = useRouter();
    const t = useTranslations('reservationCompleted');
    const locale = useLocale();
    const { customerId, isAuthenticated } = useAppAuth();
    const queryClient = useQueryClient();
    const [reservationData, setReservationData] =
        useState<ReservationResponse | null>(null);
    const isLoggedIn = isAuthenticated && !!customerId;
    const [isLoading, setIsLoading] = useState(true);
    const [shouldRedirect, setShouldRedirect] = useState(false);
    const pathname = usePathname();
    const isReservationCompletedPage = pathname.includes(
        '/reservation-completed'
    );
    const { setGlobalLoading } = useLoading();

    useEffect(() => {
        setGlobalLoading(isLoading);
    }, [isLoading, setGlobalLoading]);

    useEffect(() => {
        // React Query cache'den order data'yı al
        const cachedReservation = queryClient.getQueryData<ReservationResponse>(
            ['completedReservation']
        );

        if (!cachedReservation) {
            // No order data found, redirect to orders page
            setShouldRedirect(true);
            router.replace(`/${locale}/orders`);
            return;
        }

        // Reservation data bulundu, state'e set et
        setReservationData(cachedReservation);
        setIsLoading(false);
    }, [locale, queryClient, router]);

    // Clear React Query cache when component unmounts or user navigates away
    useEffect(() => {
        if (!isReservationCompletedPage) {
            // Clear cache when leaving the page
            queryClient.removeQueries({ queryKey: ['completedReservation'] });
        }
    }, [queryClient, isReservationCompletedPage]);

    const handleContinueShopping = () => {
        // Clear cache before navigating
        queryClient.removeQueries({ queryKey: ['completedReservation'] });
        router.push(`/${locale}/orders`);
    };

    const handleTrackReservation = () => {
        // Clear cache before navigating
        queryClient.removeQueries({ queryKey: ['reservationCompleted'] });
        router.push(
            `/${locale}/service/dashboard/user-dashboard/my-reservations`
        );
    };

    // If redirecting or no reservation data, show nothing
    if (shouldRedirect || !reservationData) {
        return null;
    }

    return (
        <div className=" bg-white flex items-center justify-center px-2 py-10">
            {/* Desktop & Mobile Layout */}
            <div className="w-full max-w-[800px] bg-white rounded-3xl shadow-2xl overflow-hidden relative">
                {/* Success Icon */}
                <div className="flex justify-center pt-8 md:pt-12 pb-6">
                    <div className="w-36 md:w-44">
                        <Image
                            src={okImage}
                            alt="Order Completed"
                            width={140}
                            height={20}
                            priority
                            loading="eager"
                            className="object-contain"
                            quality={100}
                        />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-900 px-4 mb-3">
                    {t('title')}
                </h1>

                {/* Subtitle */}
                <p className="text-center text-gray-700 text-sm md:text-base px-6 md:px-12 mb-8">
                    {t('subtitle')}
                </p>
                <div className="flex justify-between items-center sm:px-8 space-x-8">
                    {/* Order Details */}
                    <div className="flex flex-col w-full px-6 md:px-16 pb-8 space-y-0 z-10">
                        {/* Order Number */}
                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('fullName')}:
                            </span>
                            <span className="font-bold text-gray-900 text-sm md:text-base">
                                {reservationData.firstName}{' '}
                                {reservationData.lastName}
                            </span>
                        </div>

                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('email')}:
                            </span>
                            <span className="font-bold text-gray-900 text-sm md:text-base">
                                {reservationData.email}
                            </span>
                        </div>

                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('phone')}:
                            </span>
                            <span className="font-bold text-gray-900 text-sm md:text-base">
                                {reservationData.phone}
                            </span>
                        </div>

                        {/* Date */}
                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('date')}:
                            </span>
                            <span className="text-gray-900 text-sm md:text-base">
                                {reservationData.reservationDate} {t('at')}
                                {reservationData.reservationTime}
                            </span>
                        </div>
                    </div>
                    {/* Background Image */}
                    <div className="hidden sm:block">
                        <Image
                            src={greetingLogo}
                            alt=""
                            width={180}
                            height={80}
                            className="object-cover opacity-70"
                            priority
                            loading="eager"
                            quality={90}
                        />
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="px-6 md:px-16 pb-8 md:pb-12 flex flex-col md:flex-row gap-3 md:gap-4">
                    <button
                        onClick={handleContinueShopping}
                        className="flex-1 bg-[#6B3410] hover:bg-[#5A2D0E] text-white font-semibold py-3 md:py-4 px-6 rounded-full transition-colors shadow-lg text-sm md:text-base"
                    >
                        {t('continueShopping')}
                    </button>

                    {isLoggedIn && (
                        <button
                            onClick={handleTrackReservation}
                            className="flex-1 bg-white hover:bg-gray-50 text-[#6B3410] font-semibold py-3 md:py-4 px-6 rounded-full border-2 border-[#6B3410] transition-colors text-sm md:text-base"
                        >
                            {t('trackReservation')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
