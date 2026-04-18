'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoritesService } from '@/services/favoritesService';
import { Favorite } from '@/types/favorites-type';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

export const useFavorites = (userId?: number | null) => {
    const queryClient = useQueryClient();
    const locale = useLocale();
    const { isAuthenticated } = useAppAuth();
    const hasUserId = typeof userId === 'number' && userId > 0;

    // No caching for favorites - always fetch fresh data
    const favoritesQuery = useQuery<Favorite[], Error>({
        queryKey: ['favorites', userId],
        queryFn: () => favoritesService.getAll(),
        enabled: isAuthenticated && hasUserId
    });

    const toggleFavoriteMutation = useMutation({
        mutationFn: (productId: number) =>
            favoritesService.toggleFavorite(productId),
        onSuccess: async () => {
            // Use refetchQueries to immediately refetch the data (not just invalidate)
            await Promise.all([
                queryClient.refetchQueries({ queryKey: ['favorites', userId] }),
                queryClient.refetchQueries({
                    queryKey: ['favorite_products', locale, userId]
                }),
                queryClient.refetchQueries({
                    queryKey: ['favorites', locale, userId]
                })
            ]);
        }
    });

    return {
        favorites: favoritesQuery.data,
        isFavoritesLoading: favoritesQuery.isLoading,
        isFavoritesError: favoritesQuery.isError,
        refetchFavorites: favoritesQuery.refetch,

        toggleFavorite: toggleFavoriteMutation.mutate,
        isToggleLoading: toggleFavoriteMutation.isPending,
        isToggleError: toggleFavoriteMutation.isError,
        toggleError: toggleFavoriteMutation.error,
        isToggleSuccess: toggleFavoriteMutation.isSuccess
    };
};
