'use client';

import { ReactQueryClientProvider } from '@/lib/react-query-client-provider';
import { SessionProvider, signOut, useSession } from 'next-auth/react';
import { Toaster, toast } from 'sonner';
import { useCallback, useEffect, ReactNode, useRef } from 'react';
import CustomToast from '@/component/ui/CustomToast';
import { useQueryClient } from '@tanstack/react-query';
import { SocketProvider } from '@/providers/SocketProvider';
import { CartProvider } from '@/contexts/CartContext';
import { MobileCartProvider } from '@/contexts/MobileCartContext';
import { CookieProvider } from '@/contexts/CookieContext';
import CookieBanner from '@/component/ui/CookieBanner';
import CookieSettings from '@/component/ui/CookieSettings';
import { SearchProvider } from '@/contexts/SearchContext';
import { ClosedDateProvider } from '@/contexts/ClosedDateContext';
import ClosedDateNotification from '@/component/ui/ClosedDateNotification';
import { useMenuSync } from '@/hooks/useMenuSync';
import { useCacheValidator } from '@/hooks/useCacheValidator';
import AdvertisementOverlay from '@/component/ui/AdvertisementOverlay';
import { usePathname } from 'next/navigation';
import { clearAuthExpired, subscribeToAuthExpired } from '@/lib/auth-expired';
import {
    clearAuthRuntime,
    syncAuthRuntimeFromSession
} from '@/lib/auth-runtime';

type Props = {
    children: ReactNode;
};

/**
 * CacheValidator component validates cache on new browser sessions
 * Uses version-based approach to detect outdated localStorage data
 */
function CacheValidator() {
    useCacheValidator();
    return null;
}

function SessionWatcher() {
    const { data: session, status } = useSession();
    const userId = session?.customerId;
    const qc = useQueryClient();

    useEffect(() => {
        if (status === 'loading') return; // Do nothing while loading
        if (!session?.accessToken) {
            // user logged out — clear only user-specific caches
            qc.removeQueries({ queryKey: ['favorites'] });
            qc.removeQueries({ queryKey: ['orders'] });
            qc.removeQueries({ queryKey: ['user'] });
            sessionStorage.clear(); // Clear session storage on logout
        }
    }, [userId, qc, session?.accessToken, status]);

    return null;
}

function SessionErrorWatcher() {
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const logoutInFlightRef = useRef(false);

    const locale = pathname?.split('/')[1] || 'de';

    const signOutOnce = useCallback(() => {
        if (logoutInFlightRef.current) {
            return;
        }

        logoutInFlightRef.current = true;
        void signOut({ callbackUrl: `/${locale}/login` });
    }, [locale]);

    useEffect(() => {
        if (
            status === 'authenticated' &&
            session?.error === 'RefreshAccessTokenError'
        ) {
            signOutOnce();
        }
    }, [session?.error, signOutOnce, status]);

    useEffect(() => {
        return subscribeToAuthExpired(() => {
            signOutOnce();
        });
    }, [signOutOnce]);

    useEffect(() => {
        syncAuthRuntimeFromSession(status, session);

        if (status === 'unauthenticated') {
            logoutInFlightRef.current = false;
            clearAuthExpired();
            clearAuthRuntime();
            return;
        }

        if (
            status === 'authenticated' &&
            !logoutInFlightRef.current &&
            session?.error !== 'RefreshAccessTokenError'
        ) {
            clearAuthExpired();
        }
    }, [session, session?.error, status]);

    return null;
}

/**
 * MenuSyncWatcher component listens to WebSocket 'menu-updated' events
 * and invalidates relevant React Query caches when backend data changes.
 */
function MenuSyncWatcher() {
    useMenuSync();
    return null;
}

export function Providers({ children }: Props) {
    return (
        <SessionProvider refetchOnWindowFocus={false}>
            <ReactQueryClientProvider>
                <CacheValidator />
                <SessionWatcher />
                <SessionErrorWatcher />
                <ClosedDateProvider>
                    <CookieProvider>
                        <SocketProvider>
                            <MenuSyncWatcher />
                            <SearchProvider>
                                <CartProvider>
                                    <MobileCartProvider>
                                        <ClosedDateNotification />
                                        <AdvertisementOverlay />
                                        {children}
                                        <CookieBanner />
                                        <CookieSettings />
                                    </MobileCartProvider>
                                </CartProvider>
                            </SearchProvider>
                        </SocketProvider>
                    </CookieProvider>
                </ClosedDateProvider>
                <Toaster
                    position="top-right"
                    richColors
                    closeButton
                    duration={5000}
                    theme="light"
                    expand
                    offset={24}
                    toastOptions={{
                        classNames: {
                            toast: 'rounded-xl shadow-lg',
                            title: 'font-semibold',
                            description: 'text-sm text-gray-600',
                            actionButton: 'bg-light-brown text-white',
                            cancelButton: 'bg-gray-200 text-gray-900'
                        }
                    }}
                />
            </ReactQueryClientProvider>
        </SessionProvider>
    );
}

// Helpers to show custom toasts anywhere
export const showCustomToast = {
    success: (title: string, description?: string) =>
        toast.custom((t) => (
            <CustomToast
                id={t}
                title={title}
                description={description}
                variant="success"
            />
        )),
    error: (title: string, description?: string) =>
        toast.custom((t) => (
            <CustomToast
                id={t}
                title={title}
                description={description}
                variant="error"
            />
        )),
    info: (title: string, description?: string) =>
        toast.custom((t) => (
            <CustomToast
                id={t}
                title={title}
                description={description}
                variant="info"
            />
        )),
    warning: (title: string, description?: string) =>
        toast.custom((t) => (
            <CustomToast
                id={t}
                title={title}
                description={description}
                variant="warning"
            />
        ))
};
