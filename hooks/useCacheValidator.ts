'use client';

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
    validateCacheOnMount,
    CacheType,
    CacheValidationResult
} from '@/lib/cache-validator';

// Map cache types to React Query keys
const CACHE_TYPE_TO_QUERY_KEY: Record<CacheType, string[]> = {
    products: ['products', 'prioritizedProducts', 'favorite_products'],
    prioritizedProducts: ['prioritizedProducts'],
    categories: ['categories'],
    gallery: ['gallery'],
    'restaurant-settings': ['restaurant-settings'],
    'active-served-zones': ['active-served-zones'],
    'payment-methods': ['payment-methods']
};

/**
 * Hook to validate cache on new browser sessions
 *
 * This hook should be used at the app root level (in Providers)
 * It automatically validates cache when:
 * - Browser is opened for the first time (new session)
 * - Browser was closed and reopened
 *
 * It does NOT validate on:
 * - Page refresh
 * - Route navigation
 * - Window focus
 *
 * This prevents the issue where closed browsers have outdated localStorage
 * while WebSocket handles real-time updates for already open browsers.
 */
export function useCacheValidator() {
    const [isValidating, setIsValidating] = useState(false);
    const [validationComplete, setValidationComplete] = useState(false);
    const queryClient = useQueryClient();

    useEffect(() => {
        let mounted = true;

        async function validate() {
            if (!mounted) return;

            setIsValidating(true);

            try {
                const result: CacheValidationResult =
                    await validateCacheOnMount();

                if (mounted) {
                    // If cache types were invalidated, also invalidate React Query cache
                    if (
                        result.validated &&
                        result.invalidatedTypes.length > 0
                    ) {
                        console.log(
                            '🔄 Invalidating React Query cache for:',
                            result.invalidatedTypes
                        );

                        // Invalidate React Query cache for each changed type
                        for (const type of result.invalidatedTypes) {
                            const queryKeys = CACHE_TYPE_TO_QUERY_KEY[type];
                            if (queryKeys) {
                                for (const key of queryKeys) {
                                    queryClient.invalidateQueries({
                                        queryKey: [key]
                                    });
                                }
                            }
                        }

                        console.log(
                            '📦 Cache validation completed on new session'
                        );
                    }

                    setValidationComplete(true);
                    setIsValidating(false);
                }
            } catch (error) {
                console.error('Cache validation error:', error);
                if (mounted) {
                    setIsValidating(false);
                    setValidationComplete(true);
                }
            }
        }

        validate();

        return () => {
            mounted = false;
        };
    }, [queryClient]); // Added queryClient dependency

    return {
        isValidating,
        validationComplete
    };
}
