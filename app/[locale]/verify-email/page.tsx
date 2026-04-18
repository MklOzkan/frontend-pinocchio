// app/[locale]/verify-email/[token]/page.tsx
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { toast } from 'sonner';

interface VerificationResponse {
    ok: boolean;
    success: number;
    tokenExpires: boolean;
    message: string;
}

export default function VerifyEmailPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const t = useTranslations();
    const locale = useLocale();

    const [verificationStatus, setVerificationStatus] = useState<
        'loading' | 'success' | 'error'
    >('loading');
    const [message, setMessage] = useState('');
    const [isVerifying, setIsVerifying] = useState(true);

    const token = searchParams.get('token');
    const email = searchParams.get('email');

    const verifyEmail = useCallback(
        async (verificationToken: string) => {
            try {
                setIsVerifying(true);

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-email`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            token: verificationToken
                        })
                    }
                );

                const data: VerificationResponse = await response.json();

                if (data.ok) {
                    setVerificationStatus('success');
                    setMessage(data.message || 'Email verified successfully!');
                    toast.success('Email verified successfully!');

                    // ✅ Redirect to login after 3 seconds
                    setTimeout(() => {
                        router.push(`/${locale}/login?verified=true`);
                    }, 3000);
                } else {
                    setVerificationStatus('error');
                    setMessage(data.message || 'Email verification failed');
                    toast.error(data.message || 'Email verification failed');
                }
            } catch (error) {
                console.error('Email verification error:', error);
                setVerificationStatus('error');
                setMessage('An error occurred during verification');
                toast.error('An error occurred during verification');
            } finally {
                setIsVerifying(false);
            }
        },
        [router, locale]
    );

    useEffect(() => {
        if (token) {
            verifyEmail(token);
        } else {
            setVerificationStatus('error');
            setMessage('Invalid verification link');
            setIsVerifying(false);
        }
    }, [token, verifyEmail]);

    if (!token) {
        router.push(`/${locale}/login`);
        return null; // Prevent rendering if no token is present
    }

    const handleRetryVerification = () => {
        if (token) {
            setVerificationStatus('loading');
            verifyEmail(token);
        }
    };

    const goToLogin = () => {
        router.push(`/${locale}/login`);
    };

    const goToHome = () => {
        router.push(`/${locale}`);
    };

    const handleResendVerification = async () => {
        setIsVerifying(true);
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/resend-verification`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: email })
            }
        );

        const data = await response.json();

        if (response.ok && data.success) {
            toast.success('Verification email resent successfully!');
        } else {
            toast.error(data.message || 'Failed to resend verification email');
        }

        setIsVerifying(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        Email Verification
                    </h2>
                </div>

                <div className="bg-white shadow-md rounded-lg p-6">
                    {/* Loading State */}
                    {verificationStatus === 'loading' && (
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                            <p className="mt-4 text-gray-600">
                                {isVerifying
                                    ? 'Verifying your email...'
                                    : 'Processing...'}
                            </p>
                        </div>
                    )}

                    {/* Success State */}
                    {verificationStatus === 'success' && (
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                                <svg
                                    className="h-6 w-6 text-green-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M5 13l4 4L19 7"
                                    ></path>
                                </svg>
                            </div>
                            <h3 className="mt-4 text-lg font-medium text-gray-900">
                                Email Verified Successfully!
                            </h3>
                            <p className="mt-2 text-sm text-gray-600">
                                {message}
                            </p>
                            <p className="mt-2 text-sm text-gray-500">
                                You will be redirected to login page in a few
                                seconds...
                            </p>
                            <div className="mt-6 space-y-3">
                                <button
                                    onClick={goToLogin}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Go to Login
                                </button>
                                <button
                                    onClick={goToHome}
                                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Go to Home
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {verificationStatus === 'error' && (
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                                <svg
                                    className="h-6 w-6 text-red-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    ></path>
                                </svg>
                            </div>
                            <h3 className="mt-4 text-lg font-medium text-gray-900">
                                Verification Failed
                            </h3>
                            <p className="mt-2 text-sm text-gray-600">
                                {message}
                            </p>
                            <div className="mt-6 space-y-3">
                                <button
                                    onClick={handleRetryVerification}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Retry Verification
                                </button>
                                <button
                                    onClick={goToLogin}
                                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Go to Login
                                </button>
                                <button
                                    onClick={goToHome}
                                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Go to Home
                                </button>
                            </div>
                            <div className="mt-4 text-sm text-gray-500">
                                <button
                                    onClick={handleResendVerification}
                                    className="focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                    disabled={isVerifying}
                                >
                                    <span className="text-blue-600 hover:underline">
                                        {t('resendVerification')}
                                    </span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
