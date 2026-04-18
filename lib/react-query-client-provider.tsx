'use client';

import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode, useEffect, useState } from 'react';
import { createQueryClient } from '@/lib/react-query-client';
import { createLocalStoragePersister } from '@/lib/query-persister';
import { subscribeToAuthExpired } from '@/lib/auth-expired';

// Cache TTL: 30 days (public data doesn't change often, WebSocket handles updates)
const CACHE_MAX_AGE = 1000 * 60 * 60 * 24 * 30;

export function ReactQueryClientProvider({
    children
}: {
    children: ReactNode;
}) {
    // Create QueryClient once and memoize it
    const [queryClient] = useState(() => createQueryClient());
    const [persister] = useState(() => createLocalStoragePersister());

    useEffect(() => {
        return subscribeToAuthExpired(() => {
            void queryClient.cancelQueries();
        });
    }, [queryClient]);

    // Always use PersistQueryClientProvider
    // It handles SSR automatically - persister only runs on client
    return (
        <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{
                persister,
                maxAge: CACHE_MAX_AGE,
                dehydrateOptions: {
                    shouldDehydrateQuery: (query) => {
                        // Only persist successful queries for public data
                        const queryKey = query.queryKey;
                        if (!queryKey || queryKey.length === 0) return false;
                        const firstKey = queryKey[0];
                        const publicKeys = [
                            'products',
                            'prioritizedProducts',
                            'categories',
                            'gallery',
                            'restaurant-settings',
                            'active-served-zones'
                        ];
                        return (
                            query.state.status === 'success' &&
                            typeof firstKey === 'string' &&
                            publicKeys.includes(firstKey)
                        );
                    }
                }
            }}
        >
            {children}
            {/* Only show devtools in development */}
            {process.env.NODE_ENV === 'development' && (
                <ReactQueryDevtools initialIsOpen={false} position="bottom" />
            )}
        </PersistQueryClientProvider>
    );
}
