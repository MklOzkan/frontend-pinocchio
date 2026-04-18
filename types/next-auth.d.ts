import NextAuth from 'next-auth';

declare module 'next-auth' {
    interface Session {
        customerId?: number | null;
        loginType?: 'credentials' | 'google';
        hasPassword?: boolean;
        hasGoogleAccount?: boolean;
        isEmailVerified: boolean;
        provider?: string;
        accessToken?: string;
        refreshToken?: string;
        error?: string;
        user?: {
            customerId?: number | null;
            id?: string;
            email?: string;
            firstName?: string;
            lastName?: string;
            role?: string;
            isUserNew?: boolean;
            securityToken?: string;
        };
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        customerId?: number | null;
        loginType?: 'credentials' | 'google';
        hasPassword?: boolean;
        hasGoogleAccount?: boolean;
        isEmailVerified: boolean;
        provider?: string;
        accessToken?: string;
        refreshToken?: string;
        accessTokenExpires?: number;
        error?: string;
        user?: {
            customerId?: number | null;
            id?: string;
            email?: string;
            firstName?: string;
            lastName?: string;
            role?: string;
            isUserNew?: boolean;
            accessToken?: string;
            refreshToken?: string;
            securityToken?: string;
        };
    }
}

declare module 'next-auth' {
    interface User {
        customerId?: number | null;
        id?: string;
        email?: string;
        firstName?: string;
        lastName?: string;
        role?: string;
        loginType?: 'credentials' | 'google';
        hasPassword?: boolean;
        hasGoogleAccount?: boolean;
        isEmailVerified: boolean;
        provider?: string;
        isUserNew?: boolean;
        accessToken?: string;
        refreshToken?: string;
        securityToken?: string;
    }
}
