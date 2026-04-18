'use client';

import {
    PersistedClient,
    Persister
} from '@tanstack/react-query-persist-client';

const STORAGE_KEY = 'REACT_QUERY_PUBLIC_CACHE';

// Only persist public data query keys
// Cache version validation system (see CACHE_VERSION_SYSTEM.md) ensures
// this persisted data stays in sync across browser sessions
const PUBLIC_QUERY_KEYS = [
    'products',
    'prioritizedProducts',
    'categories',
    'gallery',
    'restaurant-settings',
    'active-served-zones'
];

/**
 * Check if a query key should be persisted
 * Only public data (products, categories, gallery) should be persisted
 */
function shouldPersistQuery(queryKey: readonly unknown[]): boolean {
    if (!queryKey || queryKey.length === 0) return false;
    const firstKey = queryKey[0];
    return typeof firstKey === 'string' && PUBLIC_QUERY_KEYS.includes(firstKey);
}

/**
 * Custom localStorage persister that only persists public data
 * User-specific data (favorites, orders, etc.) is NOT persisted
 */
export function createLocalStoragePersister(): Persister {
    return {
        persistClient: async (client: PersistedClient) => {
            try {
                // Filter to only include public queries
                const filteredClient: PersistedClient = {
                    ...client,
                    clientState: {
                        ...client.clientState,
                        queries: client.clientState.queries.filter((query) =>
                            shouldPersistQuery(query.queryKey)
                        ),
                        mutations: [] // Don't persist mutations
                    }
                };

                const serialized = JSON.stringify(filteredClient);
                localStorage.setItem(STORAGE_KEY, serialized);
            } catch (error) {
                console.warn('Failed to persist query cache:', error);
            }
        },

        restoreClient: async (): Promise<PersistedClient | undefined> => {
            try {
                const cached = localStorage.getItem(STORAGE_KEY);
                if (!cached) return undefined;

                const parsed = JSON.parse(cached) as PersistedClient;

                // Validate the restored client
                if (!parsed || !parsed.clientState) {
                    return undefined;
                }

                return parsed;
            } catch (error) {
                console.warn('Failed to restore query cache:', error);
                // Clear corrupted cache
                localStorage.removeItem(STORAGE_KEY);
                return undefined;
            }
        },

        removeClient: async () => {
            try {
                localStorage.removeItem(STORAGE_KEY);
            } catch (error) {
                console.warn('Failed to remove query cache:', error);
            }
        }
    };
}
