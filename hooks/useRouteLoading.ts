'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLoading } from '@/contexts/LoadingContext';

/**
 * Hook to automatically show loading on route changes
 * Use this in your root layout or main component
 */
export function useRouteLoading() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { showLoading, hideGlobalLoading } = useLoading();

    useEffect(() => {
        // Hide loading when route change is complete
        hideGlobalLoading();
    }, [pathname, searchParams, hideGlobalLoading]);

    // Return functions for manual control if needed
    return { showLoading, hideGlobalLoading };
}
