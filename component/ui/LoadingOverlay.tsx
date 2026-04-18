'use client';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import CustomToast from '@/component/ui/CustomToast';

interface LoadingOverlayProps {
    children: React.ReactNode;
    showLoginSuccess?: boolean; // Optional prop to control login success detection
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
    children,
    showLoginSuccess = true
}) => {
    const t = useTranslations();
    const searchParams = useSearchParams();
    const [showContent, setShowContent] = useState(false);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        if (!isClient) return;

        if (showLoginSuccess) {
            // Check URL parameters for login success
            const fromAppleLogin = searchParams.get('fromAppleLogin');
            const fromGoogleLogin = searchParams.get('fromGoogleLogin');
            const fromKeycloakLogin = searchParams.get('fromKeycloakLogin');
            const fromCredentialsLogin = searchParams.get(
                'fromCredentialsLogin'
            );

            const hasLoginSuccess =
                fromAppleLogin === 'true' ||
                fromGoogleLogin === 'true' ||
                fromKeycloakLogin === 'true' ||
                fromCredentialsLogin === 'true';

            if (hasLoginSuccess) {
                // Show toast and then content with delay
                setTimeout(() => {
                    // Use custom toaster with slide-in animation
                    // toast.custom((toastId) => (
                    //     <CustomToast
                    //         id={toastId}
                    //         title={t('loginSuccessful')}
                    //         description={t('welcomeBackMessage')}
                    //         variant="success"
                    //     />
                    // ));

                    // ✅ Clear URL parameters after showing toast
                    setTimeout(() => {
                        // Remove the login success parameters from URL
                        const currentUrl = new URL(window.location.href);
                        currentUrl.searchParams.delete('fromAppleLogin');
                        currentUrl.searchParams.delete('fromGoogleLogin');
                        currentUrl.searchParams.delete('fromKeycloakLogin');
                        currentUrl.searchParams.delete('fromCredentialsLogin');

                        // Update URL without triggering a page reload
                        window.history.replaceState(
                            {},
                            '',
                            currentUrl.toString()
                        );

                        setShowContent(true);
                    }, 300);
                }, 200);
            } else {
                // No login success, show content immediately
                setShowContent(true);
            }
        } else {
            // Don't check for login success, just show <content></content>
            setShowContent(true);
        }
    }, [searchParams, t, isClient, showLoginSuccess]);

    // Show loading until client-side hydration is complete
    if (!isClient) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-lg font-semibold text-gray-700">
                        {t('loading')}...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Content with fade-in effect */}
            <div
                className={`transition-opacity duration-500 ${
                    showContent ? 'opacity-100' : 'opacity-0'
                }`}
            >
                {children}
            </div>
        </>
    );
};
