// utils/functions/token-validation.ts
import { jwtDecode } from 'jwt-decode';

interface TokenPayload {
    sub: string;
    email: string;
    iat: number;
    exp: number;
    role?: string;
}

export const isJWT = (token: string): boolean => {
    return token.includes('.') && token.split('.').length === 3;
};

export const isTokenValid = (token: string, provider?: string): boolean => {
    if (!token) return false;

    try {
        // ✅ For JWT tokens (credentials, keycloak id_tokens)
        if (isJWT(token)) {
            const decoded = jwtDecode<TokenPayload>(token);
            const currentTime = Math.floor(Date.now() / 1000);
            return decoded.exp > currentTime;
        }

        // ✅ For OAuth access tokens (Google, Apple)
        // These are opaque tokens - we can't validate expiry client-side
        // NextAuth handles their validation
        if (provider && ['google', 'apple', 'keycloak'].includes(provider)) {
            return token.length > 0; // Basic existence check
        }

        return false;
    } catch (error) {
        console.error('Token validation error:', error);
        return false;
    }
};

// ✅ Session-based validation (recommended for NextAuth)
export const isSessionValid = (tokenData: any): boolean => {
    if (!tokenData) return false;

    // Check if NextAuth session has required fields
    const hasUser = !!(tokenData.user?.id || tokenData.user?.email);
    const hasToken = !!tokenData.accessToken;

    // For JWT tokens, check expiry
    if (tokenData.accessToken && isJWT(tokenData.accessToken)) {
        return hasUser && hasToken && isTokenValid(tokenData.accessToken);
    }

    // For OAuth tokens, trust NextAuth's session management
    if (
        tokenData.provider &&
        ['google', 'apple', 'keycloak'].includes(tokenData.provider)
    ) {
        return hasUser && hasToken;
    }

    return hasUser && hasToken;
};
