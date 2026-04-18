'use client';

import { useSyncExternalStore } from 'react';
import {
    getAuthRuntimeSnapshot,
    subscribeToAuthRuntime
} from '@/lib/auth-runtime';
import { useAuthExpired } from '@/hooks/useAuthExpired';

export function useAppAuth() {
    const authState = useSyncExternalStore(
        subscribeToAuthRuntime,
        getAuthRuntimeSnapshot,
        getAuthRuntimeSnapshot
    );
    const isAuthExpired = useAuthExpired();
    const customerId =
        authState.customerId ?? authState.user?.customerId ?? null;
    const role = authState.user?.role;
    const isAuthenticated =
        authState.status === 'authenticated' &&
        authState.error !== 'RefreshAccessTokenError' &&
        !isAuthExpired;
    const hasFreshAccessToken =
        isAuthenticated &&
        !!authState.accessToken &&
        (!authState.accessTokenExpiresAt ||
            Date.now() < authState.accessTokenExpiresAt);

    return {
        ...authState,
        customerId,
        role,
        isAuthenticated,
        isAuthExpired,
        hasFreshAccessToken,
        email: authState.user?.email ?? '',
        firstName: authState.user?.firstName ?? '',
        lastName: authState.user?.lastName ?? '',
        securityToken: authState.user?.securityToken ?? ''
    };
}
