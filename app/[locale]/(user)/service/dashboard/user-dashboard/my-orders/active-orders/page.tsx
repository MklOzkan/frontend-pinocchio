'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLocale, useTranslations } from 'next-intl';
import Loading from '@/component/ui/loading';
import { useRouter } from 'next/navigation';
import { UserOrderResponseDto } from '@/types/order-types';
import { MdDeliveryDining } from 'react-icons/md';
import { IoStorefront } from 'react-icons/io5';
import OrderDetailsSidebar from '@/component/order-components/OrderDetailsSidebar';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orderService } from '@/services/orderService';
import { toast } from 'sonner';
import { swConfirm } from '@/utils/swal';

type RemainingMinutes = {
    orderId: number;
    minutes: number;
};

export default function ActiveOrdersPage() {
    const { data: session, status } = useRequireAuth();
    const locale = useLocale();
    const router = useRouter();
    const t = useTranslations('myOrders');
    const queryClient = useQueryClient();
    const [remainingMinutes, setRemainingMinutes] = useState<
        RemainingMinutes[]
    >([]);

    const userId = session?.customerId ? Number(session.customerId) : 0;
    const shouldFetchOrders = status === 'authenticated' && userId > 0;
    const activeOrdersQueryKey = ['activeOrders', userId, locale] as const;

    const [selectedOrder, setSelectedOrder] =
        useState<UserOrderResponseDto | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const {
        data: orders,
        isLoading,
        isError,
        error
    } = useQuery<UserOrderResponseDto[], Error>({
        queryKey: activeOrdersQueryKey,
        queryFn: () => orderService.fetchActiveOrders({ userId, locale }),
        enabled: shouldFetchOrders
    });

    // Cancel order mutation
    const cancelOrderMutation = useMutation({
        mutationFn: (orderId: number) =>
            orderService.cancelOrder({ orderId, locale }),
        onSuccess: () => {
            toast.success(t('orderCancelledSuccess'));
            queryClient.invalidateQueries({
                queryKey: activeOrdersQueryKey
            });
            setIsSidebarOpen(false);
            setSelectedOrder(null);
        },
        onError: (error: Error) => {
            toast.error(error.message || t('orderCancelledError'));
        }
    });

    // Calculate remaining time
    useEffect(() => {
        const calculateRemainingTime = () => {
            if (!orders || orders.length <= 0) return [];

            return (orders as UserOrderResponseDto[]).map((order) => {
                const orderTime = order.approvedAt
                    ? new Date(order.approvedAt).getTime()
                    : new Date(order.createdAt).getTime();
                const now = new Date().getTime();
                const elapsedMinutes = Math.floor(
                    (now - orderTime) / (1000 * 60)
                );
                const remaining = order.deliveryTime - elapsedMinutes;
                return { orderId: order.id, minutes: Math.max(remaining, 0) };
            });
        };

        setRemainingMinutes(calculateRemainingTime());

        const interval = setInterval(() => {
            setRemainingMinutes(calculateRemainingTime());
        }, 60000);

        return () => clearInterval(interval);
    }, [orders]);

    const handleOrderClick = useCallback((order: UserOrderResponseDto) => {
        setSelectedOrder(order);
        setIsSidebarOpen(true);
    }, []);

    const handleCloseSidebar = useCallback(() => {
        setIsSidebarOpen(false);
        setTimeout(() => setSelectedOrder(null), 300);
    }, []);

    const handleCancelOrder = useCallback(
        async (orderId: number) => {
            const result = await swConfirm(
                t('cancelOrder'),
                'question',
                t('cancelOrderConfirm'),
                t('confirmCancel'),
                t('close')
            );
            if (result.isConfirmed) {
                cancelOrderMutation.mutate(orderId);
            }
        },
        [cancelOrderMutation, t]
    );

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
            case 1:
                return t('received');
            case 2:
                return t('preparing');
            case 3:
                return t('onDelivery');
            case 6:
                return t('confirmed');
            default:
                return '';
        }
    };

    const getStatusClasses = (status: number) => {
        const statusClasses: { [key: number]: string } = {
            1: 'bg-amber-100 text-amber-700',
            2: 'bg-preparing text-preparing',
            3: 'bg-onDelivery text-onDelivery',
            6: 'bg-blue-100 text-blue-700'
        };
        return statusClasses[status] || 'bg-gray-200 text-gray-700';
    };

    const getEstimatedTime = (order: UserOrderResponseDto) => {
        if (order.isLaterPlanned && order.laterPlannedTime) {
            return order.laterPlannedTime;
        }
        if (order.estimatedDeliveryTime) {
            return `~${order.estimatedDeliveryTime}`;
        }
        return order.deliveryTime;
    };

    if (status === 'loading' || (shouldFetchOrders && isLoading && !orders)) {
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
                        {error?.message || t('somethingWentWrong')}
                    </p>
                </div>
            </div>
        );
    }

    if (!orders || orders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-16 md:p-8 text-center">
                <div className="text-[5rem] mb-6 opacity-50">📦</div>
                <h3 className="text-2xl text-[#2c3e50] mb-2">
                    {t('noActiveOrders')}
                </h3>
                <p className="text-base text-[#666] mb-8">
                    {t('noActiveOrdersDescription')}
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
                                {t('estimatedTime')}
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
                                        {formatDate(order.createdAt)}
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
                                    <span className="text-sm text-gray-600">
                                        {order.isLaterPlanned && order.laterPlannedTime
                                            ? order.laterPlannedTime
                                            : remainingMinutes.find(
                                                    (rm) => rm.orderId === order.id
                                                )
                                                ? `${remainingMinutes.find((rm) => rm.orderId === order.id)?.minutes} ${t('minutes')}${order.estimatedDeliveryTime ? ` (~${order.estimatedDeliveryTime})` : ''}`
                                                : getEstimatedTime(order)}
                                    </span>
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
                                    {formatDate(order.createdAt)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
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
                                <span className="text-sm text-gray-500">
                                    {order.isLaterPlanned && order.laterPlannedTime
                                        ? order.laterPlannedTime
                                        : remainingMinutes.find(
                                                (rm) => rm.orderId === order.id
                                            )
                                            ? `${remainingMinutes.find((rm) => rm.orderId === order.id)?.minutes} ${t('minutes')}${order.estimatedDeliveryTime ? ` (~${order.estimatedDeliveryTime})` : ''}`
                                            : getEstimatedTime(order)}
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

            {/* Order Details Sidebar */}
            <OrderDetailsSidebar
                order={selectedOrder}
                isOpen={isSidebarOpen}
                onClose={handleCloseSidebar}
                onCancelOrder={handleCancelOrder}
                isCancelling={cancelOrderMutation.isPending}
                isActiveOrder={true}
            />
        </div>
    );
}
