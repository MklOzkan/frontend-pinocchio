import type { Session } from 'next-auth';
import { jwtDecode } from 'jwt-decode';
import { getIsAuthExpired } from '@/lib/auth-expired';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthUser = {
    customerId?: number | null;
    id?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
    isUserNew?: boolean;
    securityToken?: string;
};

type JwtPayload = {
    exp?: number;
};

export type AuthRuntimeSnapshot = {
    initialized: boolean;
    status: AuthStatus;
    accessToken: string | null;
    accessTokenExpiresAt: number | null;
    refreshToken: string | null;
    error?: string;
    customerId?: number | null;
    loginType?: 'credentials' | 'google';
    hasPassword?: boolean;
    hasGoogleAccount?: boolean;
    isEmailVerified?: boolean;
    provider?: string;
    user: AuthUser | null;
};

const ACCESS_TOKEN_SKEW_MS = 60_000;

const INITIAL_SNAPSHOT: AuthRuntimeSnapshot = {
    initialized: false,
    status: 'loading',
    accessToken: null,
    accessTokenExpiresAt: null,
    refreshToken: null,
    error: undefined,
    customerId: undefined,
    loginType: undefined,
    hasPassword: undefined,
    hasGoogleAccount: undefined,
    isEmailVerified: undefined,
    provider: undefined,
    user: null
};

let authRuntimeSnapshot = INITIAL_SNAPSHOT;

const listeners = new Set<() => void>();

function emitAuthRuntimeChange() {
    listeners.forEach((listener) => listener());
}

function decodeAccessTokenExpiry(accessToken?: string | null) {
    if (!accessToken) {
        return null;
    }

    try {
        const decoded = jwtDecode<JwtPayload>(accessToken);

        if (!decoded.exp) {
            return null;
        }

        return decoded.exp * 1000 - ACCESS_TOKEN_SKEW_MS;
    } catch {
        return null;
    }
}

function normalizeUser(session?: Session | null): AuthUser | null {
    if (!session?.user) {
        return null;
    }

    return {
        customerId: session.user.customerId,
        id: session.user.id,
        email: session.user.email,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        role: session.user.role,
        isUserNew: session.user.isUserNew,
        securityToken: session.user.securityToken
    };
}

function areSnapshotsEqual(
    previousSnapshot: AuthRuntimeSnapshot,
    nextSnapshot: AuthRuntimeSnapshot
) {
    return (
        previousSnapshot.initialized === nextSnapshot.initialized &&
        previousSnapshot.status === nextSnapshot.status &&
        previousSnapshot.accessToken === nextSnapshot.accessToken &&
        previousSnapshot.accessTokenExpiresAt ===
            nextSnapshot.accessTokenExpiresAt &&
        previousSnapshot.refreshToken === nextSnapshot.refreshToken &&
        previousSnapshot.error === nextSnapshot.error &&
        previousSnapshot.customerId === nextSnapshot.customerId &&
        previousSnapshot.loginType === nextSnapshot.loginType &&
        previousSnapshot.hasPassword === nextSnapshot.hasPassword &&
        previousSnapshot.hasGoogleAccount === nextSnapshot.hasGoogleAccount &&
        previousSnapshot.isEmailVerified === nextSnapshot.isEmailVerified &&
        previousSnapshot.provider === nextSnapshot.provider &&
        previousSnapshot.user?.customerId === nextSnapshot.user?.customerId &&
        previousSnapshot.user?.id === nextSnapshot.user?.id &&
        previousSnapshot.user?.email === nextSnapshot.user?.email &&
        previousSnapshot.user?.firstName === nextSnapshot.user?.firstName &&
        previousSnapshot.user?.lastName === nextSnapshot.user?.lastName &&
        previousSnapshot.user?.role === nextSnapshot.user?.role &&
        previousSnapshot.user?.isUserNew === nextSnapshot.user?.isUserNew &&
        previousSnapshot.user?.securityToken ===
            nextSnapshot.user?.securityToken
    );
}

function setAuthRuntimeSnapshot(nextSnapshot: AuthRuntimeSnapshot) {
    if (areSnapshotsEqual(authRuntimeSnapshot, nextSnapshot)) {
        return authRuntimeSnapshot;
    }

    authRuntimeSnapshot = nextSnapshot;
    emitAuthRuntimeChange();
    return authRuntimeSnapshot;
}

export function getAuthRuntimeSnapshot() {
    return authRuntimeSnapshot;
}

export function subscribeToAuthRuntime(listener: () => void) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

export function syncAuthRuntimeFromSession(
    status: AuthStatus,
    session?: Session | null
) {
    if (status === 'loading' && !session) {
        return setAuthRuntimeSnapshot({
            ...authRuntimeSnapshot,
            status: 'loading'
        });
    }

    if (status === 'unauthenticated' || !session) {
        return setAuthRuntimeSnapshot({
            ...INITIAL_SNAPSHOT,
            initialized: true,
            status: 'unauthenticated'
        });
    }

    return setAuthRuntimeSnapshot({
        initialized: true,
        status,
        accessToken: session.accessToken ?? null,
        accessTokenExpiresAt: decodeAccessTokenExpiry(session.accessToken),
        refreshToken: session.refreshToken ?? null,
        error: session.error,
        customerId: session.customerId,
        loginType: session.loginType,
        hasPassword: session.hasPassword,
        hasGoogleAccount: session.hasGoogleAccount,
        isEmailVerified: session.isEmailVerified,
        provider: session.provider,
        user: normalizeUser(session)
    });
}

export function clearAuthRuntime() {
    return setAuthRuntimeSnapshot({
        ...INITIAL_SNAPSHOT,
        initialized: true,
        status: 'unauthenticated'
    });
}

export function shouldSkipSessionSync() {
    return (
        getIsAuthExpired() ||
        authRuntimeSnapshot.error === 'RefreshAccessTokenError' ||
        (authRuntimeSnapshot.initialized &&
            authRuntimeSnapshot.status === 'unauthenticated')
    );
}

export function getRequestAccessToken() {
    if (getIsAuthExpired()) {
        return null;
    }

    if (
        authRuntimeSnapshot.status !== 'authenticated' ||
        authRuntimeSnapshot.error === 'RefreshAccessTokenError' ||
        !authRuntimeSnapshot.accessToken
    ) {
        return null;
    }

    if (
        authRuntimeSnapshot.accessTokenExpiresAt &&
        Date.now() >= authRuntimeSnapshot.accessTokenExpiresAt
    ) {
        return null;
    }

    return authRuntimeSnapshot.accessToken;
}
