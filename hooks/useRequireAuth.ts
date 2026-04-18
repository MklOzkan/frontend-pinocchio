'use client';

import { useEffect } from 'react';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

type UseRequireAuthOptions = {
    redirectPath?: string;
};

/**
 * Custom hook to require authentication on protected pages.
 * Automatically redirects to login if user is not authenticated or has no access token.
 *
 * @param options - Optional configuration object
 * @param options.redirectPath - Custom redirect path (defaults to /${locale}/login)
 * @returns { data: session, status } - Same as useSession for easy replacement
 *
 * @example
 * // Basic usage (redirects to login)
 * const { data: session, status } = useRequireAuth();
 *
 * @example
 * // Custom redirect path
 * const { data: session, status } = useRequireAuth({
 *   redirectPath: '/custom-path'
 * });
 */
export function useRequireAuth(options?: UseRequireAuthOptions) {
    const {
        accessToken,
        customerId,
        error,
        hasFreshAccessToken,
        hasGoogleAccount,
        hasPassword,
        isAuthenticated,
        isEmailVerified,
        loginType,
        provider,
        refreshToken,
        status,
        user
    } = useAppAuth();
    const router = useRouter();
    const locale = useLocale();
    const redirectPath = options?.redirectPath ?? `/${locale}/login`;

    const session =
        status === 'authenticated'
            ? {
                  accessToken,
                  refreshToken,
                  error,
                  customerId,
                  loginType,
                  hasPassword,
                  hasGoogleAccount,
                  isEmailVerified,
                  provider,
                  user
              }
            : null;

    useEffect(() => {
        // Wait for session to load
        if (status === 'loading') return;

        // If user is not authenticated, redirect to login
        if (status === 'unauthenticated' || !isAuthenticated) {
            router.replace(redirectPath);
            return;
        }

        // Extra security: even if authenticated, check if access token exists
        if (
            !accessToken ||
            !hasFreshAccessToken ||
            status !== 'authenticated'
        ) {
            router.replace(redirectPath);
            return;
        }
    }, [
        accessToken,
        hasFreshAccessToken,
        isAuthenticated,
        redirectPath,
        router,
        status
    ]);

    // Return same shape as useSession for easy replacement
    return { data: session, status };
}
