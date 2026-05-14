'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './useSocket';
import { updateCachedVersion, CacheType } from '@/lib/cache-validator';

// Backend'den gelen menu update type'ları
type MenuUpdateType =
    | 'products'
    | 'categories'
    | 'materials'
    | 'allergens'
    | 'gallery'
    | 'restaurant-settings'
    | 'active-served-zones'
    | 'payment-methods'
    | 'advertisements'
    | 'all';

interface MenuUpdatePayload {
    type: MenuUpdateType;
    timestamp: number;
    version?: string; // Updated version for the specific type
}

/**
 * Backend'den gelen WebSocket bildirimleriyle cache'i otomatik güncelleyen hook.
 * Bu hook, backend'de product, category, material, allergen veya gallery
 * güncellendiğinde ilgili React Query cache'lerini invalidate eder.
 *
 * Query Keys kullanılan yerler:
 * - ['products', locale] -> orders/page.tsx, SearchContext.tsx
 * - ['prioritizedProducts', locale] -> orders/page.tsx
 * - ['favorite_products', locale, userId] -> orders/page.tsx
 * - ['categories', locale] -> orders/layout.tsx
 * - ['gallery', locale] -> gallery/page.tsx
 * - ['restaurant-settings'] -> useSettings.ts
 */
export const useMenuSync = () => {
    const queryClient = useQueryClient();
    const { socket, isConnected } = useSocket();

    useEffect(() => {
        if (!socket || !isConnected) return;

        const handleMenuUpdate = (payload: MenuUpdatePayload) => {
            console.log('Menu updated via WebSocket:', payload);

            const { type, version } = payload;

            // Map update type to cache type for version storage
            const cacheTypeMap: Partial<Record<MenuUpdateType, CacheType[]>> = {
                products: ['products', 'prioritizedProducts'],
                categories: ['categories'],
                gallery: ['gallery'],
                'restaurant-settings': ['restaurant-settings'],
                'active-served-zones': ['active-served-zones'],
                'payment-methods': ['payment-methods']
            };

            // Update version for specific cache type(s)
            if (version && cacheTypeMap[type]) {
                cacheTypeMap[type]!.forEach((cacheType) => {
                    updateCachedVersion(cacheType, version);
                });
            }

            // invalidateQueries prefix matching kullanır,
            // yani ['products'] ile başlayan tüm query'leri invalidate eder
            // Bu sayede ['products', 'en'], ['products', 'de'] vs. hepsi invalidate olur
            switch (type) {
                case 'products':
                    // Products ve ilgili cache'leri invalidate et
                    // Prefix matching: ['products'] -> ['products', locale] eşleşir
                    queryClient.invalidateQueries({ queryKey: ['products'] });
                    queryClient.invalidateQueries({
                        queryKey: ['prioritizedProducts']
                    });
                    queryClient.invalidateQueries({
                        queryKey: ['favorite_products']
                    });
                    queryClient.invalidateQueries({ queryKey: ['favorites'] });
                    break;

                case 'categories':
                    // ['categories'] -> ['categories', locale] eşleşir
                    queryClient.invalidateQueries({ queryKey: ['categories'] });
                    // Categories değişince products da etkilenebilir (category bilgisi embed)
                    queryClient.invalidateQueries({ queryKey: ['products'] });
                    queryClient.invalidateQueries({
                        queryKey: ['prioritizedProducts']
                    });
                    break;

                case 'materials':
                    // Materials değişince products da etkilenebilir (defaultMaterials embed)
                    queryClient.invalidateQueries({ queryKey: ['products'] });
                    queryClient.invalidateQueries({
                        queryKey: ['prioritizedProducts']
                    });
                    queryClient.invalidateQueries({
                        queryKey: ['favorite_products']
                    });
                    break;

                case 'allergens':
                    // Allergens değişince products da etkilenebilir (allergens embed)
                    queryClient.invalidateQueries({ queryKey: ['products'] });
                    queryClient.invalidateQueries({
                        queryKey: ['prioritizedProducts']
                    });
                    queryClient.invalidateQueries({
                        queryKey: ['favorite_products']
                    });
                    break;

                case 'gallery':
                    // ['gallery'] -> ['gallery', locale] eşleşir
                    queryClient.invalidateQueries({ queryKey: ['gallery'] });
                    break;
                case 'restaurant-settings':
                    queryClient.invalidateQueries({
                        queryKey: ['restaurant-settings']
                    });
                    break;
                case 'active-served-zones':
                    queryClient.invalidateQueries({
                        queryKey: ['active-served-zones']
                    });
                    break;

                case 'payment-methods':
                    queryClient.invalidateQueries({
                        queryKey: ['payment-methods']
                    });
                    break;

                case 'advertisements':
                    queryClient.invalidateQueries({
                        queryKey: ['advertisements']
                    });
                    break;

                case 'all':
                    // Tüm menu cache'ini temizle
                    queryClient.invalidateQueries({ queryKey: ['products'] });
                    queryClient.invalidateQueries({
                        queryKey: ['prioritizedProducts']
                    });
                    queryClient.invalidateQueries({
                        queryKey: ['favorite_products']
                    });
                    queryClient.invalidateQueries({ queryKey: ['favorites'] });
                    queryClient.invalidateQueries({ queryKey: ['categories'] });
                    queryClient.invalidateQueries({ queryKey: ['gallery'] });
                    queryClient.invalidateQueries({
                        queryKey: ['restaurant-settings']
                    });
                    queryClient.invalidateQueries({
                        queryKey: ['payment-methods']
                    });
                    queryClient.invalidateQueries({
                        queryKey: ['advertisements']
                    });
                    break;

                default:
                    console.warn('Unknown menu update type:', type);
            }
        };

        // WebSocket event listener'ı ekle
        socket.on('menu-updated', handleMenuUpdate);

        // Cleanup: Component unmount olduğunda listener'ı kaldır
        return () => {
            socket.off('menu-updated', handleMenuUpdate);
        };
    }, [socket, isConnected, queryClient]);
};
