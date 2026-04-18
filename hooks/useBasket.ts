'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { basketService } from '@/services/basketService';
import { campaignService } from '@/services/campaignService';
import { CreateBasket } from '@/types/basket-types';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

export function useBasket(userId?: number) {
    const { customerId, isAuthenticated } = useAppAuth();
    const queryClient = useQueryClient();
    const t = useTranslations();
    const locale = useLocale();
    const userIdToUse = userId ?? customerId ?? undefined;
    const hasUserId = typeof userIdToUse === 'number' && userIdToUse > 0;

    // Query for fetching user's baskets
    const fetchBasketsQuery = useQuery({
        queryKey: ['baskets', userIdToUse, locale],
        queryFn: () => basketService.fetchAllBaskets(userIdToUse!, locale),
        enabled: isAuthenticated && hasUserId,
        staleTime: 1000 * 60 * 5 // 5 minutes
    });

    const createBasketMutation = useMutation({
        mutationFn: basketService.createBasket,
        onSuccess: () => {
            // Invalidate and refetch basket with correct query key
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });

            // Show success toast
            toast.success('Basket created successfully');
        },
        onError: (error: unknown) => {
            let message = 'Something went wrong';

            if (error instanceof Error) {
                message = error.message;
            } else if (typeof error === 'string') {
                message = error;
            } else if (
                error &&
                typeof error === 'object' &&
                'message' in error
            ) {
                message = String(error.message);
            }
        }
    });

    const createMultipleBasketsMutation = useMutation({
        mutationFn: (payload: {
            userId: number;
            basketsData: CreateBasket[];
        }) =>
            basketService.createMultipleBaskets(
                payload.userId,
                payload.basketsData
            ),
        onSuccess: () => {
            // Invalidate and refetch basket with correct query key
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });

            // Show success toast
            toast.success('Baskets added to basket successfully');
        },
        onError: (error: unknown) => {
            let message = 'Something went wrong';

            if (error instanceof Error) {
                message = error.message;
            } else if (typeof error === 'string') {
                message = error;
            } else if (
                error &&
                typeof error === 'object' &&
                'message' in error
            ) {
                message = String(error.message);
            }
        }
    });

    const deleteBasketItemMutation = useMutation({
        mutationFn: basketService.deleteBasketItem,
        onSuccess: () => {
            // Invalidate and refetch basket with correct query key
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });

            // Show success toast
            toast.success('Basket item deleted successfully');
        },
        onError: (error: unknown) => {
            let message = 'Something went wrong';

            if (error instanceof Error) {
                message = error.message;
            } else if (typeof error === 'string') {
                message = error;
            } else if (
                error &&
                typeof error === 'object' &&
                'message' in error
            ) {
                message = String(error.message);
            }
            toast.error(message);
        }
    });

    const clearBasketMutation = useMutation({
        mutationFn: basketService.clearBasket,
        onSuccess: () => {
            // Invalidate and refetch basket with correct query key
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });

            // Show success toast
            toast.success('Basket cleared successfully');
        },
        onError: (error: unknown) => {
            let message = 'Something went wrong';

            if (error instanceof Error) {
                message = error.message;
            } else if (typeof error === 'string') {
                message = error;
            } else if (
                error &&
                typeof error === 'object' &&
                'message' in error
            ) {
                message = String(error.message);
            }

            toast.error(message);
        }
    });

    const updateBasketNoteMutation = useMutation({
        mutationFn: (payload: {
            basketId: number;
            note: string;
            locale: string;
            userId: number;
        }) => basketService.updateBasketItem(payload),
        onSuccess: () => {
            // Invalidate and refetch basket with correct query key
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });

            // Show success toast
            toast.success('Basket note updated successfully');
        },
        onError: (error: unknown) => {
            const message =
                error instanceof Error ? error.message : 'Something went wrong';
            toast.error(message);
        }
    });

    const updateBasketQuantityMutation = useMutation({
        mutationFn: (payload: {
            basketId: number;
            quantity: number;
            locale: string;
            userId: number;
        }) => basketService.updateBasketQuantity(payload),
        onSuccess: () => {
            // Invalidate and refetch basket with correct query key
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });

            // Show success toast
            toast.success('Basket quantity updated successfully');
        },
        onError: (error: unknown) => {
            const message =
                error instanceof Error ? error.message : 'Something went wrong';
            toast.error(message);
        }
    });

    const addCampaignToBasketMutation = useMutation({
        mutationFn: campaignService.addCampaignToBasket,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });
            toast.success(t('campaign.addedToCart'));
        },
        onError: (error: unknown) => {
            const message =
                error instanceof Error ? error.message : 'Something went wrong';
            toast.error(message);
        }
    });

    const updateBundleQuantityMutation = useMutation({
        mutationFn: campaignService.updateBundleQuantity,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
        },
        onError: (error: unknown) => {
            const message =
                error instanceof Error ? error.message : 'Something went wrong';
            toast.error(message);
        }
    });

    const removeBundleMutation = useMutation({
        mutationFn: campaignService.removeBundle,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['baskets', userIdToUse, locale]
            });
            toast.success(t('campaign.removedFromCart'));
        },
        onError: (error: unknown) => {
            const message =
                error instanceof Error ? error.message : 'Something went wrong';
            toast.error(message);
        }
    });

    return {
        // Fetch baskets
        baskets: fetchBasketsQuery.data,
        isFetchBasketsLoading: fetchBasketsQuery.isLoading,
        isFetchBasketsError: fetchBasketsQuery.isError,
        fetchBasketsError: fetchBasketsQuery.error,
        refetchBaskets: fetchBasketsQuery.refetch,

        createBasket: createBasketMutation.mutate,
        isCreateBasketLoading: createBasketMutation.isPending,
        isCreateBasketError: createBasketMutation.isError,
        isCreateBasketSuccess: createBasketMutation.isSuccess,
        errorCreateBasket: createBasketMutation.error,

        createMultipleBaskets: createMultipleBasketsMutation.mutate,
        isCreateMultipleBasketsLoading: createMultipleBasketsMutation.isPending,
        isCreateMultipleBasketsError: createMultipleBasketsMutation.isError,
        isCreateMultipleBasketsSuccess: createMultipleBasketsMutation.isSuccess,
        errorCreateMultipleBaskets: createMultipleBasketsMutation.error,

        deleteBasketItem: deleteBasketItemMutation.mutate,
        isDeleteBasketItemLoading: deleteBasketItemMutation.isPending,
        isDeleteBasketItemError: deleteBasketItemMutation.isError,
        isDeleteBasketItemSuccess: deleteBasketItemMutation.isSuccess,
        errorDeleteBasketItem: deleteBasketItemMutation.error,

        clearBasket: clearBasketMutation.mutate,
        isClearBasketLoading: clearBasketMutation.isPending,
        isClearBasketError: clearBasketMutation.isError,
        isClearBasketSuccess: clearBasketMutation.isSuccess,
        errorClearBasket: clearBasketMutation.error,

        updateBasketNote: updateBasketNoteMutation.mutate,
        isUpdateBasketNoteLoading: updateBasketNoteMutation.isPending,
        isUpdateBasketNoteError: updateBasketNoteMutation.isError,
        isUpdateBasketNoteSuccess: updateBasketNoteMutation.isSuccess,
        errorUpdateBasketNote: updateBasketNoteMutation.error,

        updateBasketQuantity: updateBasketQuantityMutation.mutate,
        isUpdateBasketQuantityLoading: updateBasketQuantityMutation.isPending,
        isUpdateBasketQuantityError: updateBasketQuantityMutation.isError,
        isUpdateBasketQuantitySuccess: updateBasketQuantityMutation.isSuccess,
        errorUpdateBasketQuantity: updateBasketQuantityMutation.error,

        addCampaignToBasket: addCampaignToBasketMutation.mutate,
        isAddCampaignToBasketLoading: addCampaignToBasketMutation.isPending,

        updateBundleQuantity: updateBundleQuantityMutation.mutate,
        isUpdateBundleQuantityLoading: updateBundleQuantityMutation.isPending,

        removeBundle: removeBundleMutation.mutate,
        isRemoveBundleLoading: removeBundleMutation.isPending
    };
}
