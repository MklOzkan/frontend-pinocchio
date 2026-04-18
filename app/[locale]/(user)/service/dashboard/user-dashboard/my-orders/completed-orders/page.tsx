'use client';

import React, { useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLocale, useTranslations } from 'next-intl';
import Loading from '@/component/ui/loading';
import { useRouter } from 'next/navigation';
import {
    PaginatedOrdersResponseDto,
    UserOrderResponseDto
} from '@/types/order-types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { orderService } from '@/services/orderService';
import { MdDeliveryDining } from 'react-icons/md';
import { IoStorefront } from 'react-icons/io5';
import OrderDetailsSidebar from '@/component/order-components/OrderDetailsSidebar';

export default function CompletedOrdersPage() {
    const { data: session, status } = useRequireAuth();
    const locale = useLocale();
    const router = useRouter();
    const t = useTranslations('myOrders');
    const [currentPage, setCurrentPage] = useState(1);

    const userId = session?.customerId ? Number(session.customerId) : 0;
    const shouldFetchOrders = status === 'authenticated' && userId > 0;

    const [selectedOrder, setSelectedOrder] =
        useState<UserOrderResponseDto | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const {
        data: completedOrdersData,
        isLoading,
        isError,
        error
    } = useQuery<PaginatedOrdersResponseDto>({
        queryKey: ['completedOrders', userId, locale, currentPage],
        queryFn: () =>
            orderService.fetchCompletedOrders({
                userId,
                locale,
                page: currentPage
            }),
        enabled: shouldFetchOrders,
        // Keep the last page visible while the next page loads.
        placeholderData: keepPreviousData
    });

    const handleOrderClick = (order: UserOrderResponseDto) => {
        setSelectedOrder(order);
        setIsSidebarOpen(true);
    };

    const handleCloseSidebar = () => {
        setIsSidebarOpen(false);
        setTimeout(() => setSelectedOrder(null), 300);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString(locale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusText = (status: number) => {
        switch (status) {
            case 4:
                return t('delivered');
            case 5:
                return t('cancelled');
            default:
                return '';
        }
    };

    const getStatusClasses = (status: number) => {
        const statusClasses: { [key: number]: string } = {
            4: 'bg-delivered',
            5: 'bg-cancelled'
        };
        return statusClasses[status] || 'bg-gray-200 text-gray-700';
    };

    if (
        status === 'loading' ||
        (shouldFetchOrders && isLoading && !completedOrdersData)
    ) {
        return <Loading />;
    }

    if (!shouldFetchOrders) {
        return null;
    }

    if (isError) {
        return (
            <div className="flex items-center justify-center p-16 md:p-8">
                <div className="text-center p-8 bg-red-50 border border-red-200 rounded-xl">
                    <h3 className="text-2xl text-red-900 mb-2">
                        {t('errorLoadingOrders')}
                    </h3>
                    <p className="text-base text-red-800">
                        {(error as Error)?.message || t('somethingWentWrong')}
                    </p>
                </div>
            </div>
        );
    }

    if (!completedOrdersData?.data || completedOrdersData.data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-16 md:p-8 text-center">
                <div className="text-[5rem] mb-6 opacity-50">📦</div>
                <h3 className="text-2xl text-[#2c3e50] mb-2">
                    {t('noCompletedOrders')}
                </h3>
                <p className="text-base text-[#666] mb-8">
                    {t('noCompletedOrdersDescription')}
                </p>
                <button
                    className="px-8 py-4 bg-[#8b4513] text-white rounded-lg text-base font-semibold transition-all duration-300 hover:bg-[#6d3510] hover:scale-105"
                    onClick={() => router.push(`/${locale}/menu`)}
                >
                    {t('browseMenu')}
                </button>
            </div>
        );
    }

    const { data: orders, meta } = completedOrdersData;

    return (
        <div className="w-full">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b-2 border-gray-200">
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t('orderNumber')}
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t('date')}
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t('status')}
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                                {t('total')}
                            </th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
                                {t('action')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order: UserOrderResponseDto) => (
                            <tr
                                key={order.id}
                                className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                                onClick={() => handleOrderClick(order)}
                            >
                                <td className="px-4 py-4">
                                    <span className="font-semibold text-gray-900">
                                        #{order.orderNumber}
                                    </span>
                                </td>
                                <td className="px-4 py-4">
                                    <span className="text-sm text-gray-600">
                                        {formatDate(
                                            order.completedAt || order.createdAt
                                        )}
                                    </span>
                                </td>
                                <td className="px-4 py-4">
                                    <p className="inline-flex items-center gap-2">
                                        <span
                                            className={`p-2 rounded-full ${getStatusClasses(order.status)}`}
                                        ></span>
                                        <span
                                            className={`text-sm font-medium text-center`}
                                        >
                                            {getStatusText(order.status)}
                                        </span>
                                    </p>
                                </td>
                                <td className="px-4 py-4">
                                    <span className="font-semibold text-[#8b4513]">
                                        CHF {order.totalPrice.toFixed(2)}
                                    </span>
                                </td>
                                <td className="px-4 py-4 text-center">
                                    <button
                                        className="px-4 py-2 bg-[#8b4513] text-white rounded-lg text-sm font-medium hover:bg-[#6d3510] transition-colors"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleOrderClick(order);
                                        }}
                                    >
                                        {t('viewDetails')}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden flex flex-col gap-4">
                {orders.map((order: UserOrderResponseDto) => (
                    <div
                        key={order.id}
                        className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer transition-all duration-300 hover:border-[#8b4513] hover:shadow-md"
                        onClick={() => handleOrderClick(order)}
                    >
                        {/* Header: Order number and status */}
                        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                            <span className="font-bold text-gray-900">
                                #{order.orderNumber}
                            </span>
                            <p className="inline-flex items-center gap-2">
                                <span
                                    className={`p-2 rounded-full text-xs font-semibold ${getStatusClasses(order.status)}`}
                                ></span>
                                <span>{getStatusText(order.status)}</span>
                            </p>
                        </div>

                        {/* Order info */}
                        <div className="space-y-2 mb-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">
                                    {t('date')}:
                                </span>
                                <span className="text-sm text-gray-700">
                                    {formatDate(
                                        order.completedAt || order.createdAt
                                    )}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">
                                    {t('orderType')}:
                                </span>
                                <div className="flex items-center gap-1">
                                    {order.orderType === 'DELIVERY' ? (
                                        <MdDeliveryDining className="w-4 h-4 text-gray-500" />
                                    ) : (
                                        <IoStorefront className="w-4 h-4 text-gray-500" />
                                    )}
                                    <span className="text-sm text-gray-700">
                                        {order.orderType === 'DELIVERY'
                                            ? t('delivery')
                                            : t('pickup')}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">
                                    {t('payment')}:
                                </span>
                                <span className="text-sm text-gray-700">
                                    {order.paymentMethod.name}
                                </span>
                            </div>
                        </div>

                        {/* Footer: Total and action */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                            <span className="font-bold text-lg text-[#8b4513]">
                                CHF {order.totalPrice.toFixed(2)}
                            </span>
                            <button
                                className="px-4 py-2 bg-[#8b4513] text-white rounded-lg text-sm font-medium hover:bg-[#6d3510] transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleOrderClick(order);
                                }}
                            >
                                {t('viewDetails')}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8 pt-8 border-t-2 border-gray-200">
                    <button
                        className="px-4 py-2 bg-white text-[#8b4513] border-2 border-[#8b4513] rounded-lg text-sm font-semibold transition-all duration-300 hover:bg-[#8b4513] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={!meta.hasPreviousPage}
                    >
                        {t('previous')}
                    </button>

                    <div className="flex gap-2">
                        {Array.from(
                            { length: meta.totalPages },
                            (_, i) => i + 1
                        ).map((page) => {
                            const showPage =
                                page === 1 ||
                                page === meta.totalPages ||
                                (page >= currentPage - 1 &&
                                    page <= currentPage + 1);

                            if (!showPage) {
                                if (
                                    page === currentPage - 2 ||
                                    page === currentPage + 2
                                ) {
                                    return (
                                        <span
                                            key={page}
                                            className="px-2 py-1 text-gray-400"
                                        >
                                            ...
                                        </span>
                                    );
                                }
                                return null;
                            }

                            return (
                                <button
                                    key={page}
                                    className={`w-10 h-10 flex items-center justify-center border-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                                        currentPage === page
                                            ? 'bg-[#8b4513] text-white border-[#8b4513]'
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-[#8b4513] hover:text-[#8b4513]'
                                    }`}
                                    onClick={() => handlePageChange(page)}
                                >
                                    {page}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        className="px-4 py-2 bg-white text-[#8b4513] border-2 border-[#8b4513] rounded-lg text-sm font-semibold transition-all duration-300 hover:bg-[#8b4513] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={!meta.hasNextPage}
                    >
                        {t('next')}
                    </button>
                </div>
            )}

            {/* Order Details Sidebar */}
            <OrderDetailsSidebar
                order={selectedOrder}
                isOpen={isSidebarOpen}
                onClose={handleCloseSidebar}
                isActiveOrder={false}
            />
        </div>
    );
}
