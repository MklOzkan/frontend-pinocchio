// hooks/useLoginAuth.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signIn, signOut } from 'next-auth/react';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import React from 'react';
import CustomToast from '@/component/ui/CustomToast';
import { useTranslations } from 'next-intl';
import { LoginCredentials, GoogleLoginCredentials } from '@/types/auth-types';
import { useAppAuth } from '@/hooks/useAppAuth';

export function useLoginAuth(redirect: string) {
    const authState = useAppAuth();
    const router = useRouter();
    const locale = useLocale();
    const queryClient = useQueryClient();
    const t = useTranslations();

    // ✅ Credentials login mutation
    const loginMutation = useMutation({
        mutationFn: async (credentials: LoginCredentials) => {
            const result = await signIn('credentials', {
                ...credentials,
                redirect: false
            });
            if (!result?.ok) {
                throw new Error(result?.error || 'Login failed');
            }
            return result;
        },
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: t('success.login'),
                    description: t('loginSuccessful'),
                    variant: 'success'
                })
            );
            router.push(
                `/${locale}${redirect.startsWith('/') ? '' : '/'}${redirect}`
            );
            queryClient.invalidateQueries({ queryKey: ['user'] });
        },
        onError: (error: Error) => {
            console.error('Login error:', error);
            let errorMessage = 'Login failed';

            if (error.message === 'fetch failed') {
                errorMessage = 'Network error. Please try again.';
            } else if (error.message === 'Unauthorized') {
                errorMessage = 'Invalid email or password';
            }
        }
    });

    /**
     * ✅ Google login mutation - Keycloak IDP üzerinden
     *
     * Keycloak'tan gelen authorization code'u backend'e gönderiyoruz
     * Backend, Keycloak token endpoint'inden token alıyor
     */
    const googleLoginMutation = useMutation({
        mutationFn: async (googleCredentials: GoogleLoginCredentials) => {
            const result = await signIn('credentials', {
                code: googleCredentials.code,
                state: googleCredentials.state,
                redirectUri: googleCredentials.redirectUri,
                redirect: false
            });

            if (!result?.ok) {
                throw new Error(result?.error || 'Google login failed');
            }
            return result;
        },
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: t('success.login'),
                    description: t('googleLoginSuccessful'),
                    variant: 'success'
                })
            );
            router.push(
                `/${locale}${redirect.startsWith('/') ? '' : '/'}${redirect}`
            );
            queryClient.invalidateQueries({ queryKey: ['user'] });
        },
        onError: (error: Error) => {
            console.error('Google login error:', error);
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: t('errors.loginFailed'),
                    description: t('googleLoginFailed'),
                    variant: 'error'
                })
            );
        }
    });

    // ✅ Logout mutation
    const logoutMutation = useMutation({
        mutationFn: async () => {
            await signOut({ redirect: false });
        },
        onSuccess: () => {
            toast.success('Logged out successfully');
            router.push(`/${locale}`);
            queryClient.clear();
        },
        onError: (error) => {
            console.error('Logout error:', error);
            toast.error('Logout failed');
        }
    });

    return {
        // Session data
        session: authState.status === 'authenticated' ? authState : null,
        isAuthenticated: authState.isAuthenticated,
        isLoading: authState.status === 'loading',

        // Login functions
        login: loginMutation.mutate,
        loginAsync: loginMutation.mutateAsync,
        googleLogin: googleLoginMutation.mutate,
        googleLoginAsync: googleLoginMutation.mutateAsync,
        logout: logoutMutation.mutate,

        // Loading states
        isLoginLoading: loginMutation.isPending,
        isGoogleLoginLoading: googleLoginMutation.isPending,
        isLogoutLoading: logoutMutation.isPending,

        // Error states
        loginError: loginMutation.error,
        googleError: googleLoginMutation.error,

        // Helper functions
        resetLoginError: loginMutation.reset,
        resetGoogleError: googleLoginMutation.reset
    };
}
