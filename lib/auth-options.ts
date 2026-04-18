import type { NextAuthOptions } from 'next-auth';
import type { User } from 'next-auth';
import type { JWT } from 'next-auth/jwt';
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { authService } from '@/services/authService';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

interface CredentialsInput {
    email?: string;
    password?: string;
    code?: string;
    state?: string;
    redirectUri?: string;
}

interface TokenPayload {
    exp?: number;
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/')
    .trim()
    .replace(/\/+$/, '');

function decodeTokenExpiry(token?: string) {
    if (!token) {
        return null;
    }

    try {
        const decoded = jwtDecode<TokenPayload>(token);
        return {
            exp: decoded.exp,
            expiresAt: decoded.exp
                ? new Date(decoded.exp * 1000).toISOString()
                : null
        };
    } catch {
        return null;
    }
}

function logRefreshDebug(message: string, details?: Record<string, unknown>) {
    if (process.env.NODE_ENV === 'production') {
        return;
    }

    console.info(`[NextAuth][refresh] ${message}`, details ?? {});
}

function getTokenExpiry(accessToken: string): number {
    try {
        const decoded = jwtDecode<TokenPayload>(accessToken);
        return (
            (decoded.exp ?? Math.floor(Date.now() / 1000 + 300)) * 1000 - 60000
        );
    } catch {
        return Date.now() + 5 * 60 * 1000;
    }
}

const refreshInFlight = new Map<string, Promise<JWT>>();
const RECENT_REFRESH_TTL_MS = 15_000;
const recentRefreshResults = new Map<
    string,
    { refreshedToken: JWT; expiresAt: number }
>();

function getRecentRefreshResult(refreshToken: string) {
    const cached = recentRefreshResults.get(refreshToken);

    if (!cached) {
        return null;
    }

    if (cached.expiresAt <= Date.now()) {
        recentRefreshResults.delete(refreshToken);
        return null;
    }

    return cached.refreshedToken;
}

function rememberRecentRefreshResult(
    previousRefreshToken: string,
    refreshedToken: JWT
) {
    recentRefreshResults.set(previousRefreshToken, {
        refreshedToken,
        expiresAt: Date.now() + RECENT_REFRESH_TTL_MS
    });
}

async function refreshAccessToken(token: JWT) {
    const key = token.refreshToken;

    if (!key) {
        return token;
    }

    const recentResult = getRecentRefreshResult(key);
    if (recentResult) {
        logRefreshDebug('Reusing recently refreshed token result', {
            previousRefreshTokenExpiry: decodeTokenExpiry(key),
            accessTokenExpiry: decodeTokenExpiry(recentResult.accessToken),
            refreshTokenExpiry: decodeTokenExpiry(recentResult.refreshToken)
        });
        return recentResult;
    }

    const existing = refreshInFlight.get(key);
    if (existing) {
        return existing;
    }

    const promise = doRefresh(token)
        .then((refreshedToken) => {
            if (
                refreshedToken.refreshToken &&
                !refreshedToken.error &&
                refreshedToken.refreshToken !== key
            ) {
                rememberRecentRefreshResult(key, refreshedToken);
            }

            return refreshedToken;
        })
        .finally(() => {
            refreshInFlight.delete(key);
        });

    refreshInFlight.set(key, promise);
    return promise;
}

async function doRefresh(token: JWT) {
    const delays = [0, 500, 1500];
    let lastError: unknown;
    let permanentFailure = false;

    logRefreshDebug('Attempting access token refresh', {
        apiUrl: API_URL,
        accessTokenExpiresAt:
            typeof token.accessTokenExpires === 'number'
                ? new Date(token.accessTokenExpires).toISOString()
                : null,
        refreshTokenExpiry: decodeTokenExpiry(token.refreshToken)
    });

    for (let attempt = 0; attempt < delays.length; attempt++) {
        if (delays[attempt] > 0) {
            await new Promise((resolve) =>
                setTimeout(resolve, delays[attempt])
            );
        }

        try {
            const response = await axios.post(
                `${API_URL}/auth/refresh-token`,
                { refreshToken: token.refreshToken },
                {
                    timeout: 15000,
                    headers: {
                        ...(process.env.NEXT_PUBLIC_APP_KEY
                            ? { 'X-App-Key': process.env.NEXT_PUBLIC_APP_KEY }
                            : {})
                    }
                }
            );

            const { accessToken, refreshToken } = response.data;

            if (!accessToken) {
                throw new Error('No access token in refresh response');
            }

            logRefreshDebug('Access token refresh succeeded', {
                attempt: attempt + 1,
                accessTokenExpiry: decodeTokenExpiry(accessToken),
                refreshTokenExpiry: decodeTokenExpiry(
                    refreshToken || token.refreshToken
                )
            });

            return {
                ...token,
                accessToken,
                refreshToken: refreshToken || token.refreshToken,
                accessTokenExpires: getTokenExpiry(accessToken),
                error: undefined
            };
        } catch (error) {
            lastError = error;
            const status = axios.isAxiosError(error)
                ? error.response?.status
                : undefined;

            if (status === 401 || status === 403) {
                if (!token.refreshToken) break;
                const recentResult = getRecentRefreshResult(token.refreshToken);

                if (recentResult) {
                    logRefreshDebug(
                        'Recovered from revoked refresh token using recent refresh cache',
                        {
                            attempt: attempt + 1,
                            previousRefreshTokenExpiry: decodeTokenExpiry(
                                token.refreshToken
                            ),
                            accessTokenExpiry: decodeTokenExpiry(
                                recentResult.accessToken
                            ),
                            refreshTokenExpiry: decodeTokenExpiry(
                                recentResult.refreshToken
                            )
                        }
                    );
                    return recentResult;
                }
            }

            logRefreshDebug('Access token refresh failed', {
                attempt: attempt + 1,
                status,
                message: error instanceof Error ? error.message : String(error),
                responseData: axios.isAxiosError(error)
                    ? (error.response?.data ?? null)
                    : null
            });

            if (status === 401 || status === 403) {
                permanentFailure = true;
                break;
            }
        }
    }

    console.error(
        '[NextAuth] Token refresh failed:',
        lastError instanceof Error ? lastError.message : lastError
    );

    if (permanentFailure) {
        return {
            ...token,
            error: 'RefreshAccessTokenError'
        };
    }

    return token;
}

const authOptions: NextAuthOptions = {
    session: {
        strategy: 'jwt',
        maxAge: 7 * 24 * 60 * 60 // 7 days — match backend refresh token TTL
    },
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
                code: { label: 'Code', type: 'text' },
                state: { label: 'State', type: 'text' },
                redirectUri: { label: 'Redirect URI', type: 'text' }
            },
            async authorize(credentials: CredentialsInput | undefined) {
                if (!credentials) {
                    return null;
                }
                let res;
                // Google OAuth flow
                if (
                    credentials.code &&
                    credentials.state &&
                    credentials.redirectUri
                ) {
                    res = await authService.loginWithGoogle({
                        code: credentials.code,
                        state: credentials.state,
                        redirectUri: credentials.redirectUri
                    });
                }
                // Regular email/password login
                else if (credentials.email && credentials.password) {
                    res = await authService.login({
                        email: credentials.email,
                        password: credentials.password
                    });
                } else {
                    return null;
                }
                if (res.status === '401') {
                    return null;
                }

                return {
                    accessToken: res.accessToken,
                    refreshToken: res.refreshToken,
                    customerId: res.customerId,
                    id: res.customerId?.toString() || 'unknown',
                    email: res.email || credentials.email || '',
                    firstName: res.firstName || '',
                    lastName: res.lastName || '',
                    role: res.role === 'Customer' ? 'CUSTOMER' : 'GUEST',
                    loginType: res.loginType,
                    isUserNew: res.isUserNew || false,
                    hasGoogleAccount: res.hasGoogleAccount || false,
                    hasPassword: res.hasPassword || false,
                    isEmailVerified: res.isEmailVerified || false,
                    securityToken: res.securityToken || ''
                };
            }
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || ''
        })
    ],
    callbacks: {
        async jwt({ token, user, account }) {
            if (
                user &&
                (account?.provider === 'credentials' ||
                    (account && ['google'].includes(account.provider)))
            ) {
                const normalizedUser = user as User;

                token.accessToken = normalizedUser.accessToken;
                token.refreshToken = normalizedUser.refreshToken;
                token.accessTokenExpires = getTokenExpiry(
                    normalizedUser.accessToken || ''
                );
                token.customerId = normalizedUser.customerId;
                token.loginType = normalizedUser.loginType;
                token.hasPassword = normalizedUser.hasPassword;
                token.hasGoogleAccount = normalizedUser.hasGoogleAccount;
                token.isEmailVerified = normalizedUser.isEmailVerified;
                if (account && ['google'].includes(account.provider)) {
                    token.provider = account.provider;
                }

                logRefreshDebug('Initial login tokens stored', {
                    accessTokenExpiry: decodeTokenExpiry(
                        normalizedUser.accessToken
                    ),
                    refreshTokenExpiry: decodeTokenExpiry(
                        normalizedUser.refreshToken
                    )
                });

                token.user = {
                    customerId: normalizedUser.customerId,
                    id: normalizedUser.id,
                    email: normalizedUser.email,
                    role: normalizedUser.role,
                    firstName: normalizedUser.firstName || '',
                    lastName: normalizedUser.lastName || '',
                    isUserNew: normalizedUser.isUserNew,
                    securityToken: normalizedUser.securityToken || ''
                };
                return token;
            }

            if (
                token.accessTokenExpires &&
                Date.now() < token.accessTokenExpires
            ) {
                return token;
            }

            if (token.error === 'RefreshAccessTokenError') {
                return token;
            }

            if (token.refreshToken) {
                return refreshAccessToken(token);
            }

            logRefreshDebug('Access token expired without refresh token', {
                accessTokenExpiry:
                    typeof token.accessTokenExpires === 'number'
                        ? new Date(token.accessTokenExpires).toISOString()
                        : null
            });

            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user = token?.user;
                session.customerId = token?.customerId;
                session.loginType = token?.loginType;
                session.hasPassword = token?.hasPassword;
                session.hasGoogleAccount = token?.hasGoogleAccount;
                session.isEmailVerified = token?.isEmailVerified;
                session.accessToken = token?.accessToken as string;
                session.refreshToken = token?.refreshToken as string;
                session.error = token?.error as string | undefined;
            }
            return session;
        },
        async redirect({ url, baseUrl }) {
            // Allows relative callback URLs
            if (url.startsWith('/')) return `${baseUrl}${url}`;
            // Allows callback URLs on the same origin
            if (new URL(url).origin === baseUrl) return url;
            return baseUrl;
        }
    },
    pages: {
        signIn: '/login'
    },
    events: {
        async signIn({ account }) {
            if (account?.provider === 'google') {
                // Handle Google sign-in event
                console.log('User signed in with Google:');
            } else if (account?.provider === 'credentials') {
                // Handle credentials sign-in event
                console.log('User signed in with credentials:');
            }
        }
    }
};

export { authOptions };
// For server-only use (e.g. server actions, middleware)
export const { auth, signIn } = NextAuth(authOptions);
