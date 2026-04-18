'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLoading } from '@/contexts/LoadingContext';

/**
 * Component to handle loading state during navigation
 * Add this to your root layout
 */
export function NavigationLoader() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { hideGlobalLoading } = useLoading();
    const isFirstRender = useRef(true);

    useEffect(() => {
        // Skip first render
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        // Hide loading when navigation is complete
        hideGlobalLoading();
    }, [pathname, searchParams, hideGlobalLoading]);

    return null;
}
