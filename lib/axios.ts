import axios, {
    AxiosError,
    AxiosResponse,
    InternalAxiosRequestConfig
} from 'axios';
import { getSession } from 'next-auth/react';
import https from 'https';
import { markAuthExpired } from '@/lib/auth-expired';
import {
    getRequestAccessToken,
    shouldSkipSessionSync,
    syncAuthRuntimeFromSession
} from '@/lib/auth-runtime';

const agent = new https.Agent({
    rejectUnauthorized: process.env.NODE_ENV !== 'development'
});

// Normalize base URL (trim CR/newline/whitespace injected by env files)
const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/';
const normalizedBaseUrl =
    typeof rawBaseUrl === 'string'
        ? rawBaseUrl.trim().replace(/\/+$/, '')
        : rawBaseUrl;

let pendingSessionSync: Promise<string | null> | null = null;

async function getFreshAccessToken(forceSync = false): Promise<string | null> {
    if (!forceSync) {
        const cachedAccessToken = getRequestAccessToken();

        if (cachedAccessToken) {
            return cachedAccessToken;
        }
    }

    if (shouldSkipSessionSync()) {
        return null;
    }

    if (pendingSessionSync) {
        return pendingSessionSync;
    }

    pendingSessionSync = (async () => {
        try {
            const session = await getSession();
            const snapshot = syncAuthRuntimeFromSession(
                session ? 'authenticated' : 'unauthenticated',
                session ?? null
            );

            if (session?.error === 'RefreshAccessTokenError') {
                markAuthExpired();
                return null;
            }

            return getRequestAccessToken() ?? snapshot.accessToken;
        } finally {
            pendingSessionSync = null;
        }
    })();

    return pendingSessionSync;
}

// Create axios instance
const api = axios.create({
    baseURL: normalizedBaseUrl,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        ...(process.env.NEXT_PUBLIC_APP_KEY
            ? { 'X-App-Key': process.env.NEXT_PUBLIC_APP_KEY }
            : {})
    },
    withCredentials: false,
    httpsAgent: agent
});

// Request interceptor — attach bearer token from NextAuth session.
// NOTE: Refreshing is handled exclusively by NextAuth's jwt callback.
// We deliberately do NOT signOut here on session.error; middleware will
// redirect on the next navigation. Forcing signOut mid-request turns a
// transient refresh hiccup into a permanent logout.
api.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        if (typeof window !== 'undefined') {
            try {
                const token = await getFreshAccessToken();

                if (token && config.headers) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            } catch (error) {
                console.warn('Failed to get session:', error);
            }
        }

        return config;
    },
    (error: AxiosError) => {
        console.error('Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor — on 401, re-fetch the NextAuth session (which
// triggers the jwt callback and its retry/backoff refresh logic) and
// retry the original request ONCE with the new token. We never call
// /auth/refresh-token directly from here — doing so would race with
// NextAuth against the backend's rotating refresh tokens.
api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
            _retry?: boolean;
        };

        if (
            error.response?.status !== 401 ||
            originalRequest?._retry ||
            typeof window === 'undefined'
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const newToken = await getFreshAccessToken(true);

            if (!newToken) {
                markAuthExpired();
                return Promise.reject(error);
            }

            const oldAuth = originalRequest.headers?.Authorization;

            if (oldAuth === `Bearer ${newToken}`) {
                return Promise.reject(error);
            }

            if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return api(originalRequest);
        } catch (refreshError) {
            console.error('Token refresh failed:', refreshError);
            return Promise.reject(error);
        }
    }
);

export default api;
