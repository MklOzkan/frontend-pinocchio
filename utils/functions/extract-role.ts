import {jwtDecode} from 'jwt-decode';

interface DecodedToken {
    user?: {
        role?: string;
    };
    role?: string; // fallback if role is directly on token
}

export interface CommentUser {
    email: string;
    customerName: string;
    customerLastName: string;
}

export function extractRoleFromToken(token: string | undefined): string | null {
    if (!token) return null;

    try {
        const decoded = jwtDecode<DecodedToken>(token);
        return decoded.user?.role || decoded.role || null;
    } catch (error) {
        console.error('Invalid token format:', error);
        return null;
    }
}

export function decodeToken<T = any>(token: string | undefined): T | null {
    if (!token) return null;

    try {
        const decoded = jwtDecode<T>(token);
        return decoded;
    } catch (error) {
        console.error('Invalid token format:', error);
        return null;
    }
}

