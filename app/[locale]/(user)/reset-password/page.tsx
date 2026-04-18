'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ResetPasswordComponent from '@/component/auth-components/reset-password-component/ResetPasswordComponent';
import { TokenUtils } from '@/utils/functions/validate-token';

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token') || '';
    const email = searchParams.get('email') || '';
    const [isClient, setIsClient] = useState(false);

    // Ensure we're on the client before doing token validation
    useEffect(() => {
        setIsClient(true);
    }, []);

    // Memoize the token validation to prevent multiple calls
    const tokenValidation = useMemo(() => {
        if (!token || !isClient) return { isValid: false, isExpired: false };
        
        const validation = TokenUtils.validateSecureTokenWithExpiry(decodeURIComponent(token));
        return validation;
    }, [token, isClient]);

    // Show loading until client-side hydration is complete
    if (!isClient) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // Early return for missing token or email
    if (!token ) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="max-w-md w-full text-center">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <h2 className="text-lg font-semibold text-red-800 mb-2">
                            Invalid Reset Link
                        </h2>
                        <p className="text-red-600">
                            The password reset link is invalid or has expired.
                            Please request a new password reset.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Check token validation
    if (!tokenValidation.isValid || tokenValidation.isExpired) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="max-w-md w-full text-center">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <h2 className="text-lg font-semibold text-red-800 mb-2">
                            Invalid Reset Link
                        </h2>
                        <p className="text-red-600">
                            The password reset link is invalid or has expired.
                            Please request a new password reset.
                        </p>
                    </div>
                </div>
            </div>
        );
    }
    return <ResetPasswordComponent token={decodeURIComponent(token)} email={decodeURIComponent(email)} />;
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            }
        >
            <ResetPasswordContent />
        </Suspense>
    );
}
