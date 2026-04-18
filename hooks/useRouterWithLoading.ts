'use client';

import { useRouter as useNextRouter } from 'next/navigation';
import { useLoading } from '@/contexts/LoadingContext';
import { useCallback, useMemo } from 'react';

/**
 * Enhanced useRouter hook that shows loading on navigation
 * Drop-in replacement for next/navigation's useRouter
 */
export function useRouter() {
    const router = useNextRouter();
    const { setGlobalLoading, hideGlobalLoading } = useLoading();

    const push = useCallback(
        (href: string, options?: { scroll?: boolean }) => {
            setGlobalLoading(true, 'router-navigation');
            // Hide loading after a delay to allow page transition
            setTimeout(() => {
                hideGlobalLoading('router-navigation');
            }, 500);
            router.push(href, options);
        },
        [router, setGlobalLoading, hideGlobalLoading]
    );

    const replace = useCallback(
        (href: string, options?: { scroll?: boolean }) => {
            setGlobalLoading(true, 'router-navigation');
            // Hide loading after a delay to allow page transition
            setTimeout(() => {
                hideGlobalLoading('router-navigation');
            }, 500);
            router.replace(href, options);
        },
        [router, setGlobalLoading, hideGlobalLoading]
    );

    const prefetch = useCallback(
        (href: string) => {
            router.prefetch(href);
        },
        [router]
    );

    return useMemo(
        () => ({
            push,
            replace,
            prefetch,
            back: router.back,
            forward: router.forward,
            refresh: router.refresh
        }),
        [push, replace, prefetch, router]
    );
}
