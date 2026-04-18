// utils/apple-jwt.ts
import jwt from 'jsonwebtoken';

export interface AppleJWTConfig {
    teamId: string;
    clientId: string;
    keyId: string;
    privateKey: string;
}

// ✅ Result type for better error handling
export interface AppleJWTResult {
    success: boolean;
    clientSecret?: string;
    error?: string;
}

export function generateAppleClientSecret(
    config?: AppleJWTConfig
): AppleJWTResult {
    // Use config or environment variables
    const teamId = config?.teamId || process.env.APPLE_TEAM_ID;
    const clientId = config?.clientId || process.env.APPLE_ID;
    const keyId = config?.keyId || process.env.APPLE_KEY_ID;
    const privateKey = config?.privateKey || process.env.APPLE_PRIVATE_KEY;

    if (!teamId || !clientId || !keyId || !privateKey) {
        return {
            success: false,
            error: 'Missing Apple configuration. Please check your environment variables.'
        };
    }

    try {
        // ✅ Better private key formatting
        let formattedPrivateKey = privateKey;
        
        // Remove any existing formatting
        formattedPrivateKey = formattedPrivateKey.replace(/\\n/g, '\n');
        formattedPrivateKey = formattedPrivateKey.replace(/\\r/g, '\r');
        formattedPrivateKey = formattedPrivateKey.replace(/\\t/g, '\t');
        
        // Ensure proper PEM format
        if (!formattedPrivateKey.includes('-----BEGIN PRIVATE KEY-----')) {
            formattedPrivateKey = `-----BEGIN PRIVATE KEY-----\n${formattedPrivateKey}\n-----END PRIVATE KEY-----`;
        }

        const now = Math.floor(Date.now() / 1000);

        const payload = {
            iss: teamId,
            iat: now,
            exp: now + 6 * 30 * 24 * 60 * 60, // 6 months
            aud: 'https://appleid.apple.com',
            sub: clientId
        };

        const clientSecret = jwt.sign(payload, formattedPrivateKey, {
            algorithm: 'ES256',
            keyid: keyId
        });

        return {
            success: true,
            clientSecret
        };
    } catch (error) {
        console.error('Error generating Apple client secret:', error);
        return {
            success: false,
            error: `Failed to generate Apple client secret: ${error instanceof Error ? error.message : 'Unknown error'}`
        };
    }
}

// Helper function to validate Apple configuration
export function validateAppleConfig(): boolean {
    const required = [
        'APPLE_TEAM_ID',
        'APPLE_ID',
        'APPLE_KEY_ID',
        'APPLE_PRIVATE_KEY'
    ];

    for (const key of required) {
        if (!process.env[key]) {
            console.warn(`Missing environment variable: ${key}`);
            return false;
        }
    }

    return true;
}
