/**
 * Client-safe token validation utilities.
 * These functions do NOT require Node.js crypto and can run in the browser.
 * For token generation (server-only), see generate-token.ts
 */
export class TokenUtils {
    static validateTokenWithExpiry(token: string): {
        isValid: boolean;
        isExpired: boolean;
    } {
        try {
            const parts = token.split('.');
            if (parts.length !== 2) {
                return { isValid: false, isExpired: false };
            }

            const expiryTimestamp = parseInt(parts[0]);
            if (isNaN(expiryTimestamp)) {
                return { isValid: false, isExpired: false };
            }

            const now = new Date().getTime();
            const isExpired = now > expiryTimestamp;

            return { isValid: true, isExpired };
        } catch {
            return { isValid: false, isExpired: false };
        }
    }

    static validateSecureTokenWithExpiry(token: string): {
        isValid: boolean;
        isExpired: boolean;
        data?: { exp: number; iat: number; random: string };
    } {
        try {
            // Convert base64url to base64 by replacing characters and adding padding
            let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
            while (base64.length % 4) {
                base64 += '=';
            }

            const decoded = Buffer.from(base64, 'base64').toString('utf8');

            const tokenData = JSON.parse(decoded) as {
                exp?: number;
                iat?: number;
                random?: string;
            };

            if (
                !tokenData.exp ||
                !tokenData.iat ||
                typeof tokenData.exp !== 'number'
            ) {
                return { isValid: false, isExpired: false };
            }

            const now = new Date().getTime();
            const isExpired = now > tokenData.exp;

            return {
                isValid: true,
                isExpired,
                data: tokenData as { exp: number; iat: number; random: string }
            };
        } catch {
            return { isValid: false, isExpired: false };
        }
    }

    static getTokenAge(token: string): {
        ageInMinutes: number;
        isValid: boolean;
    } {
        try {
            const decoded = Buffer.from(token, 'base64url').toString('utf8');
            const tokenData = JSON.parse(decoded) as { iat?: number };

            if (!tokenData.iat) {
                return { ageInMinutes: -1, isValid: false };
            }

            const now = new Date().getTime();
            const ageInMs = now - tokenData.iat;
            const ageInMinutes = ageInMs / (1000 * 60);

            return { ageInMinutes, isValid: true };
        } catch {
            return { ageInMinutes: -1, isValid: false };
        }
    }

    static generateTokenExpiry(hours: number = 24): Date {
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + hours);
        return expiry;
    }
}
