import { randomBytes } from 'node:crypto';

/**
 * Server-only token generation utilities.
 * These functions require Node.js crypto and must NOT be imported in client components.
 * For client-safe validation, see validate-token.ts
 */
export class TokenGenerator {
    static generateVerificationToken(): string {
        return randomBytes(32).toString('hex');
    }

    static generateVerificationTokenWithExpiry(hours: number = 24): string {
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + hours);
        const expiryTimestamp = expiry.getTime();

        const randomPart = randomBytes(16).toString('hex');
        return `${expiryTimestamp}.${randomPart}`;
    }

    static generateSecureTokenWithExpiry(hours: number = 24): string {
        const now = new Date();
        const expiryMs = hours * 60 * 60 * 1000;
        const expiry = new Date(now.getTime() + expiryMs);

        const tokenData = {
            exp: expiry.getTime(),
            random: randomBytes(16).toString('hex'),
            iat: now.getTime()
        };

        const base64 = Buffer.from(JSON.stringify(tokenData)).toString(
            'base64'
        );
        const base64url = base64
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');
        return base64url;
    }

    static generatePasswordResetToken(): string {
        return this.generateSecureTokenWithExpiry(0.25); // 15 minutes
    }
}
