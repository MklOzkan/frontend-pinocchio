'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import CustomToast from '@/component/ui/CustomToast';
import React from 'react';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { orderService } from '@/services/orderService';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

export const useOrders = (userId: number, orderId: number) => {
    const queryClient = useQueryClient();
    const router = useRouter();
    const locale = useLocale();
    const { isAuthenticated } = useAppAuth();
    const hasUserId = userId > 0;

    const createOrderMutation = useMutation({
        mutationFn: orderService.createOrder,
        onSuccess: (data) => {
            // Store order data in React Query cache FIRST
            queryClient.setQueryData(['completedOrder'], data);

            // Redirect to order-completed page with locale IMMEDIATELY
            router.push(`/${locale}/order-completed`);

            // Invalidate basket queries AFTER redirect (with a small delay)
            // This prevents the pay-order page from redirecting due to empty cart
            setTimeout(() => {
                queryClient.invalidateQueries({
                    queryKey: ['baskets', userId]
                });
            }, 500);

            queryClient.invalidateQueries({
                queryKey: ['activeOrders', userId, locale]
            });
        },
        onError: (error) => {
            toast.error(`Failed to create order: ${error.message}`);
        }
    });

    const fetchActiveOrdersQuery = useQuery({
        queryKey: ['activeOrders', userId, locale],
        queryFn: () => orderService.fetchActiveOrders({ userId, locale }),
        enabled: isAuthenticated && hasUserId
    });

    const fetchCompletedOrdersQuery = useQuery({
        queryKey: ['completedOrders', userId, locale],
        queryFn: () => orderService.fetchCompletedOrders({ userId, locale }),
        enabled: isAuthenticated && hasUserId
    });

    const fetchOrderDetailsQuery = useQuery({
        queryKey: ['orderDetails', orderId, userId, locale],
        queryFn: () =>
            orderService.fetchOrderDetails({ orderId, userId, locale }),
        enabled: isAuthenticated && hasUserId && orderId > 0
    });

    return {
        createOrder: createOrderMutation.mutate,
        isCreateOrderSuccess: createOrderMutation.isSuccess,
        isCreateOrderLoading: createOrderMutation.isPending,
        isCreateOrderError: createOrderMutation.isError,
        createOrderError: createOrderMutation.error,

        fetchActiveOrders: fetchActiveOrdersQuery.data,
        isFetchActiveOrdersLoading: fetchActiveOrdersQuery.isLoading,
        isFetchActiveOrdersError: fetchActiveOrdersQuery.isError,
        fetchActiveOrdersError: fetchActiveOrdersQuery.error,
        fetchActiveOrdersRefetch: fetchActiveOrdersQuery.refetch,

        fetchCompletedOrders: fetchCompletedOrdersQuery.data,
        isFetchCompletedOrdersLoading: fetchCompletedOrdersQuery.isLoading,
        isFetchCompletedOrdersError: fetchCompletedOrdersQuery.isError,
        fetchCompletedOrdersError: fetchCompletedOrdersQuery.error,
        fetchCompletedOrdersRefetch: fetchCompletedOrdersQuery.refetch,

        fetchOrderDetails: fetchOrderDetailsQuery.data,
        isFetchOrderDetailsLoading: fetchOrderDetailsQuery.isLoading,
        isFetchOrderDetailsError: fetchOrderDetailsQuery.isError,
        fetchOrderDetailsError: fetchOrderDetailsQuery.error,
        fetchOrderDetailsRefetch: fetchOrderDetailsQuery.refetch
    };
};
