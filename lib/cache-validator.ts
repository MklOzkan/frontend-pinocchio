'use client';

/**
 * Cache Version Validator - Multi-Type Version System
 *
 * This module handles cache validation on new browser sessions using a TYPE-SPECIFIC version-based approach.
 * Each data type (products, categories, gallery, etc.) has its own version, ensuring that only
 * updated data is refetched while unchanged data remains cached.
 *
 * How it works:
 * 1. Uses SessionStorage to detect new browser sessions (cleared when browser closes)
 * 2. On new session, fetches current versions for ALL data types from backend
 * 3. Compares each type's version with locally stored versions
 * 4. Only clears cache for CHANGED data types (selective invalidation)
 * 5. WebSocket handles real-time updates for already open browsers
 *
 * Example:
 * - Products updated → Only products cache invalidated
 * - Categories updated → Only categories cache invalidated
 * - Gallery unchanged → Remains in cache (no unnecessary refetch)
 *
 * This prevents the issue where a closed browser has outdated localStorage data
 * while open browsers get real-time updates via WebSocket.
 */

const CACHE_VERSIONS_KEY = 'menu-cache-versions'; // Changed to plural
const SESSION_ACTIVE_KEY = 'app-session-active';
const LAST_VALIDATION_KEY = 'last-cache-validation';
const REACT_QUERY_CACHE_KEY = 'REACT_QUERY_PUBLIC_CACHE';

// Validation throttle: minimum time between validations (5 minutes)
const VALIDATION_THROTTLE = 5 * 60 * 1000;

// Supported cache types
export type CacheType =
    | 'products'
    | 'categories'
    | 'gallery'
    | 'restaurant-settings'
    | 'prioritizedProducts'
    | 'active-served-zones'
    | 'payment-methods';

// Map cache types to their React Query keys
const CACHE_TYPE_TO_QUERY_KEY: Record<CacheType, string[]> = {
    products: ['products'],
    prioritizedProducts: ['prioritizedProducts'],
    categories: ['categories'],
    gallery: ['gallery'],
    'restaurant-settings': ['restaurant-settings'],
    'active-served-zones': ['active-served-zones'],
    'payment-methods': ['payment-methods']
};

interface CacheVersionResponse {
    versions: Record<CacheType, string>;
    lastUpdate: string;
}

interface StoredVersions {
    [key: string]: string;
}

/**
 * Fetch current cache versions for all data types from backend
 * This is a lightweight endpoint that only returns version info
 */
async function fetchCacheVersions(): Promise<CacheVersionResponse | null> {
    try {
        const baseUrl =
            process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const response = await fetch(`${baseUrl}/api/cache/versions`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            // Don't use credentials for this public endpoint
            credentials: 'omit',
            // Short timeout for version check
            signal: AbortSignal.timeout(5000)
        });

        if (!response.ok) {
            console.warn('Failed to fetch cache versions:', response.status);
            return null;
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.warn('Error fetching cache versions:', error);
        // Return null on error - we'll use cached data as fallback
        return null;
    }
}

/**
 * Selectively invalidate specific query keys in React Query cache
 * This is more efficient than clearing the entire cache
 */
function invalidateSpecificCaches(changedTypes: CacheType[]): void {
    try {
        // Get the persisted cache from localStorage
        const cachedData = localStorage.getItem(REACT_QUERY_CACHE_KEY);
        if (!cachedData) return;

        const parsedCache = JSON.parse(cachedData);
        if (!parsedCache?.clientState?.queries) return;

        // Get all query keys that need to be invalidated
        const keysToInvalidate = new Set<string>();
        changedTypes.forEach((type) => {
            const queryKeys = CACHE_TYPE_TO_QUERY_KEY[type];
            queryKeys.forEach((key) => keysToInvalidate.add(key));
        });

        // Filter out invalidated queries
        parsedCache.clientState.queries =
            parsedCache.clientState.queries.filter(
                (query: { queryKey?: unknown[] }) => {
                    const firstKey = query.queryKey?.[0];
                    return !keysToInvalidate.has(firstKey as string);
                }
            );

        // Save updated cache back to localStorage
        localStorage.setItem(
            REACT_QUERY_CACHE_KEY,
            JSON.stringify(parsedCache)
        );

        console.log(
            '✅ Selective cache invalidation:',
            Array.from(keysToInvalidate)
        );
    } catch (error) {
        console.warn(
            'Failed to selectively invalidate cache, clearing all:',
            error
        );
        // Fallback: clear entire cache
        localStorage.removeItem(REACT_QUERY_CACHE_KEY);
    }
}

/**
 * Get stored versions from localStorage
 */
function getStoredVersions(): StoredVersions {
    try {
        const stored = localStorage.getItem(CACHE_VERSIONS_KEY);
        return stored ? JSON.parse(stored) : {};
    } catch {
        return {};
    }
}

/**
 * Update stored versions in localStorage
 */
function updateStoredVersions(versions: Record<CacheType, string>): void {
    try {
        localStorage.setItem(CACHE_VERSIONS_KEY, JSON.stringify(versions));
    } catch (error) {
        console.warn('Failed to update stored versions:', error);
    }
}

/**
 * Check if validation should be throttled
 * Prevents excessive API calls if app is rapidly mounted/unmounted
 * NOTE: This should NOT throttle on new browser sessions - only within same session
 */
function shouldThrottleValidation(): boolean {
    try {
        // Only throttle if we're in the SAME session (sessionStorage has the key)
        // New sessions should ALWAYS validate, regardless of localStorage timestamp
        const isExistingSession = sessionStorage.getItem(SESSION_ACTIVE_KEY);
        if (!isExistingSession) {
            // New session - never throttle
            return false;
        }

        const lastValidation = localStorage.getItem(LAST_VALIDATION_KEY);
        if (!lastValidation) return false;

        const timeSinceLastValidation = Date.now() - parseInt(lastValidation);
        return timeSinceLastValidation < VALIDATION_THROTTLE;
    } catch {
        return false;
    }
}

/**
 * Update last validation timestamp
 */
function updateValidationTimestamp(): void {
    try {
        localStorage.setItem(LAST_VALIDATION_KEY, Date.now().toString());
    } catch (error) {
        console.warn('Failed to update validation timestamp:', error);
    }
}

/**
 * Clear entire React Query persisted cache from localStorage
 * Used as fallback or when multiple types changed
 */
function clearPersistedCache(): void {
    try {
        localStorage.removeItem(REACT_QUERY_CACHE_KEY);
        console.log('✅ Entire cache cleared');
    } catch (error) {
        console.warn('Failed to clear cache:', error);
    }
}

/**
 * Result of cache validation
 */
export interface CacheValidationResult {
    validated: boolean;
    invalidatedTypes: CacheType[];
}

/**
 * Main cache validation function
 * Call this on app mount to validate cache on new browser sessions
 *
 * @returns Promise<CacheValidationResult> - validation result with invalidated types
 */
export async function validateCacheOnMount(): Promise<CacheValidationResult> {
    try {
        // Check if this is a new browser session
        const isNewSession = !sessionStorage.getItem(SESSION_ACTIVE_KEY);

        if (!isNewSession) {
            // Same session (refresh, navigation) - skip validation
            return { validated: false, invalidatedTypes: [] };
        }

        console.log('🔍 New browser session detected');

        // Throttle validation to prevent excessive API calls
        if (shouldThrottleValidation()) {
            console.log('⏭️ Validation throttled (too soon since last check)');
            sessionStorage.setItem(SESSION_ACTIVE_KEY, 'true');
            return { validated: false, invalidatedTypes: [] };
        }

        // Fetch current versions from backend
        const versionData = await fetchCacheVersions();

        if (!versionData) {
            // Backend unavailable - keep using cached data
            console.log('⚠️ Backend unavailable, using cached data');
            sessionStorage.setItem(SESSION_ACTIVE_KEY, 'true');
            updateValidationTimestamp();
            return { validated: false, invalidatedTypes: [] };
        }

        const { versions: currentVersions } = versionData;
        const storedVersions = getStoredVersions();

        console.log('Cache versions comparison:', {
            stored: storedVersions,
            current: currentVersions
        });

        // Find which cache types have changed
        const changedTypes: CacheType[] = [];
        (Object.keys(currentVersions) as CacheType[]).forEach((type) => {
            if (storedVersions[type] !== currentVersions[type]) {
                changedTypes.push(type);
            }
        });

        if (changedTypes.length > 0) {
            console.log('❌ Cache version mismatch for types:', changedTypes);

            // Selective cache invalidation - only clear changed types
            invalidateSpecificCaches(changedTypes);

            // Update stored versions
            updateStoredVersions(currentVersions);

            console.log(
                '✅ Selective cache invalidation complete - only changed data will be refetched'
            );
        } else {
            console.log('✅ All cache types are up to date');
        }

        // Mark session as active
        sessionStorage.setItem(SESSION_ACTIVE_KEY, 'true');
        updateValidationTimestamp();

        return { validated: true, invalidatedTypes: changedTypes };
    } catch (error) {
        console.error('Cache validation error:', error);
        // Mark session as active even on error to prevent repeated failures
        sessionStorage.setItem(SESSION_ACTIVE_KEY, 'true');
        return { validated: false, invalidatedTypes: [] };
    }
}

/**
 * Force clear cache and update versions
 * Useful for manual cache invalidation or error recovery
 */
export function forceClearCache(): void {
    clearPersistedCache();
    localStorage.removeItem(CACHE_VERSIONS_KEY);
    localStorage.removeItem(LAST_VALIDATION_KEY);
    sessionStorage.removeItem(SESSION_ACTIVE_KEY);
    console.log('✅ Cache force cleared');
}

/**
 * Get current cached versions
 */
export function getCachedVersions(): StoredVersions {
    return getStoredVersions();
}

/**
 * Update specific cache type version manually
 * Used when WebSocket receives version update for a specific type
 */
export function updateCachedVersion(type: CacheType, version: string): void {
    const storedVersions = getStoredVersions();
    storedVersions[type] = version;
    updateStoredVersions(storedVersions as Record<CacheType, string>);
    console.log(`📦 Cache version updated for ${type}:`, version);
}
