'use client';

import { useSyncExternalStore } from 'react';
import { getIsAuthExpired, subscribeToAuthExpired } from '@/lib/auth-expired';

export function useAuthExpired() {
    return useSyncExternalStore(
        subscribeToAuthExpired,
        getIsAuthExpired,
        () => false
    );
}
