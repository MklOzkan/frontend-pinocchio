// app/auth/callback/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLoginAuth } from '@/hooks/useLoginAuth';
import { useLocale } from 'next-intl';

export default function AuthCallback() {
    const router = useRouter();
    const [redirect] = useState(() => {
        if (typeof window === 'undefined') return '/';
        try {
            const pending = localStorage.getItem('oauthPending');
            return pending ? (JSON.parse(pending).redirect ?? '/') : '/';
        } catch {
            return '/';
        }
    });
    const { googleLogin } = useLoginAuth(redirect);
    const locale = useLocale();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const handleCallback = async () => {
            const urlParams = new URLSearchParams(window.location.search);

            // ✅ Keycloak'tan gelen parametreler
            const code = urlParams.get('code');
            const state = urlParams.get('state');
            const errorParam = urlParams.get('error');
            const errorDescription = urlParams.get('error_description');

            // Hata kontrolü
            if (errorParam) {
                console.error('OAuth error:', errorParam, errorDescription);
                setError(errorDescription || errorParam);
                localStorage.removeItem('oauthPending');

                // 3 saniye sonra login sayfasına yönlendir
                setTimeout(() => {
                    router.push(`/${locale}/login`);
                }, 3000);
                return;
            }

            // Code ve state kontrolü
            if (!code || !state) {
                console.error('Missing code or state in URL parameters');
                setError('Missing authentication parameters');
                localStorage.removeItem('oauthPending');

                setTimeout(() => {
                    router.push(`/${locale}/login`);
                }, 3000);
                return;
            }

            // CSRF koruması - state kontrolü
            const pendingRaw = localStorage.getItem('oauthPending');
            const storedState = pendingRaw
                ? JSON.parse(pendingRaw).state
                : null;
            if (state !== storedState) {
                console.error('State mismatch. Possible CSRF attack.');
                setError('Security validation failed. Please try again.');
                localStorage.removeItem('oauthPending');

                setTimeout(() => {
                    router.push(`/${locale}/login`);
                }, 3000);
                return;
            }

            // State'i temizle
            localStorage.removeItem('oauthPending');

            // ✅ Backend'e code gönder - Keycloak token exchange yapacak
            const redirectUri = `${window.location.origin}/auth/callback`;

            try {
                await googleLogin({ code, state, redirectUri });
            } catch (err) {
                console.error('Google login failed:', err);
                setError('Authentication failed. Please try again.');

                setTimeout(() => {
                    router.push(`/${locale}/login`);
                }, 3000);
            }
        };

        handleCallback();
    }, [router, googleLogin, locale]);

    // Hata durumunda
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] mx-auto p-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md text-center">
                    <svg
                        className="w-12 h-12 text-red-500 mx-auto mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <h2 className="text-lg font-semibold text-red-800 mb-2">
                        Authentication Error
                    </h2>
                    <p className="text-red-600 mb-4">{error}</p>
                    <p className="text-sm text-gray-500">
                        Redirecting to login page...
                    </p>
                </div>
            </div>
        );
    }

    // Loading durumu
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] mx-auto">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-burnt-umber mb-4"></div>
            <p className="text-burnt-umber font-medium">
                Processing authentication...
            </p>
            <p className="text-gray-500 text-sm mt-2">
                Please wait while we complete your login.
            </p>
        </div>
    );
}
