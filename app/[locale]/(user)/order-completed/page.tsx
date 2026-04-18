'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { UserOrderResponseDto } from '@/types/order-types';
import { useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import greetingLogo from '@/public/assets/images/b_logo.png';
import okImage from '@/public/assets/images/completed-order-image.png';
import Image from 'next/image';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function OrderCompletedPage() {
    const router = useRouter();
    const t = useTranslations('orderCompleted');
    const locale = useLocale();
    const { customerId, isAuthenticated, status } = useAppAuth();
    const queryClient = useQueryClient();
    const [orderData, setOrderData] = useState<UserOrderResponseDto | null>(
        null
    );
    const [isLoading, setIsLoading] = useState(true);
    const [shouldRedirect, setShouldRedirect] = useState(false);
    const pathname = usePathname();
    const isOrderCompletedPage = pathname.includes('/order-completed');

    useEffect(() => {
        // Session kontrolü - login değilse orders sayfasına yönlendir
        if (status === 'loading') {
            return; // Session yüklenirken bekle
        }

        if (!isAuthenticated || !customerId) {
            setShouldRedirect(true);
            router.replace(`/${locale}/orders`);
            return;
        }

        // React Query cache'den order data'yı al
        const cachedOrder = queryClient.getQueryData<UserOrderResponseDto>([
            'completedOrder'
        ]);

        if (!cachedOrder) {
            // No order data found, redirect to orders page
            setShouldRedirect(true);
            router.replace(`/${locale}/orders`);
            return;
        }

        // Order data bulundu, state'e set et
        setOrderData(cachedOrder);
        setIsLoading(false);
    }, [customerId, isAuthenticated, locale, queryClient, router, status]);

    // Clear React Query cache when component unmounts or user navigates away
    useEffect(() => {
        if (!isOrderCompletedPage) {
            // Clear cache when leaving the page
            queryClient.removeQueries({ queryKey: ['completedOrder'] });
        }
    }, [queryClient, isOrderCompletedPage]);

    const handleContinueShopping = () => {
        // Clear cache before navigating
        queryClient.removeQueries({ queryKey: ['completedOrder'] });
        router.push(`/${locale}/orders`);
    };

    const handleTrackOrder = () => {
        // Clear cache before navigating
        queryClient.removeQueries({ queryKey: ['completedOrder'] });
        router.push(`/${locale}/service/dashboard/user-dashboard/my-orders`);
    };

    if (status === 'loading' || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#E5D4C1]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#8B4513]"></div>
            </div>
        );
    }

    // If redirecting or no order data, show nothing
    if (shouldRedirect || !orderData) {
        return null;
    }

    // Format date - German format: "17.Oktober 2025"
    const formatDate = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleDateString('de-DE', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    // Calculate estimated delivery time
    const getEstimatedDeliveryTime = () => {
        if (orderData.isLaterPlanned && orderData.laterPlannedTime) {
            return orderData.laterPlannedTime;
        }
        return '30-40 Minuten';
    };

    return (
        <div className=" bg-white flex items-center justify-center px-2 py-10">
            {/* Desktop & Mobile Layout */}
            <div className="w-full max-w-[800px] bg-white rounded-3xl shadow-2xl overflow-hidden relative">
                {/* Success Icon */}
                <div className="flex justify-center pt-8 md:pt-12 pb-6">
                    {/* <div className="w-16 h-16 md:w-20 md:h-20 bg-[#5A8F5E] rounded-full flex items-center justify-center">
                        <svg
                            className="w-10 h-10 md:w-12 md:h-12 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    </div> */}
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
                                {t('orderNumber')}:
                            </span>
                            <span className="font-bold text-gray-900 text-sm md:text-base">
                                #{orderData.orderNumber}
                            </span>
                        </div>

                        {/* Date */}
                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('date')}:
                            </span>
                            <span className="text-gray-900 text-sm md:text-base">
                                {formatDate(orderData.createdAt)}
                            </span>
                        </div>

                        {/* Delivery Type */}
                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('deliveryType')}:
                            </span>
                            <span className="text-gray-900 text-sm md:text-base">
                                {orderData.orderType === 'DELIVERY'
                                    ? t('delivery')
                                    : t('pickup')}
                            </span>
                        </div>

                        {/* Estimated Time */}
                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('estimatedTime')}:
                            </span>
                            <span className="text-gray-900 text-sm md:text-base">
                                {getEstimatedDeliveryTime()}
                            </span>
                        </div>

                        {/* Total Amount */}
                        <div className="flex justify-between items-center py-3 md:py-4">
                            <span className="font-semibold text-gray-900 text-sm md:text-base">
                                {t('totalAmount')}:
                            </span>
                            <span className="font-bold text-gray-900 text-sm md:text-base">
                                CHF {orderData.totalPrice.toFixed(2)}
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

                    <button
                        onClick={handleTrackOrder}
                        className="flex-1 bg-white hover:bg-gray-50 text-[#6B3410] font-semibold py-3 md:py-4 px-6 rounded-full border-2 border-[#6B3410] transition-colors text-sm md:text-base"
                    >
                        {t('trackOrder')}
                    </button>
                </div>
            </div>
        </div>
    );
}
