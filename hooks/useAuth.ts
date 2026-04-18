'use client';

import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { authService } from '@/services/authService';
import { toast } from 'sonner';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';
import { signOut } from 'next-auth/react';
import CustomToast from '@/component/ui/CustomToast';
import { ChangePasswordDto, SetPasswordDto } from '@/types/auth-types';

// Query keys
export const authKeys = {
    all: ['auth'] as const,
    user: () => [...authKeys.all, 'user'] as const
};

// Combined auth hook using both NextAuth and React Query
export function useAuth() {
    const router = useRouter();
    const locale = useLocale();

    // Register mutation
    const registerMutation = useMutation({
        mutationFn: authService.register,
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Registration successful!',
                    description: 'You can now log in to your account.',
                    variant: 'success'
                })
            );
            router.push(`/${locale}/login`);
        },
        onError: (error: any) => {
            // Extract the message properly from the error
            let message = 'Registration failed';

            if (error instanceof Error) {
                message = error.message;
            } else if (typeof error === 'string') {
                message = error;
            } else if (
                error &&
                typeof error === 'object' &&
                'message' in error
            ) {
                message = String(error.message);
            }

            toast.error(message);
        }
    });

    // Reset password mutation
    const resetPasswordMutation = useMutation({
        mutationFn: ({
            token,
            newPassword
        }: {
            token: string;
            newPassword: string;
        }) => authService.resetPassword(token, newPassword),
        onSuccess: () => {
            toast.success('Password reset successful!');
            router.push(`/${locale}/login`);
        },
        onError: (error: any) => {
            let message = 'Password reset failed';

            if (error instanceof Error) {
                message = error.message;
            } else if (typeof error === 'string') {
                message = error;
            } else if (
                error &&
                typeof error === 'object' &&
                'message' in error
            ) {
                message = String(error.message);
            }

            toast.error(message);
        }
    });

    // Forgot Password Mutation
    const forgotPasswordMutation = useMutation({
        mutationFn: ({ email, locale }: { email: string; locale: string }) =>
            authService.forgotPassword(email, locale),
        onSuccess: (data) => {
            toast.success(data.message || 'Reset email sent successfully!');
        }
    });

    // Logout mutation
    const logoutMutation = useMutation({
        mutationFn: authService.logout,
        onSuccess: async () => {

            // Sign out from NextAuth
            await signOut({ redirect: false });

            localStorage.removeItem('accessToken');
            localStorage.removeItem('cart');
            sessionStorage.clear();

            // Full page redirect to avoid cascading re-renders and loading loop
            window.location.href = `/${locale}/login`;
        },
        onError: async (error: unknown) => {
            console.error('Backend logout failed:', error);
            // Still proceed with frontend logout even if backend fails
            await signOut({ redirect: false });

            localStorage.removeItem('accessToken');
            localStorage.removeItem('cart');
            sessionStorage.clear();

            // Full page redirect to avoid cascading re-renders and loading loop
            window.location.href = `/${locale}/login`;
        }
    });

    // Logout due to inactivity mutation
    const logoutDueToInactivityMutation = useMutation({
        mutationFn: authService.logout,
        onSuccess: async () => {

            // Sign out from NextAuth
            await signOut({ redirect: false });

            localStorage.removeItem('accessToken');
            localStorage.removeItem('cart');
            sessionStorage.clear();

            // Full page redirect to avoid cascading re-renders and loading loop
            window.location.href = `/${locale}/login`;
        },
        onError: async (error: unknown) => {
            console.error('Backend logout failed:', error);
            // Still proceed with frontend logout even if backend fails
            await signOut({ redirect: false });

            localStorage.removeItem('accessToken');
            localStorage.removeItem('cart');
            sessionStorage.clear();

            // Full page redirect to avoid cascading re-renders and loading loop
            window.location.href = `/${locale}/login`;
        }
    });

    const changePasswordMutation = useMutation({
        mutationFn: ({
            changePasswordDto,
            locale
        }: {
            changePasswordDto: ChangePasswordDto;
            locale: string;
        }) => authService.changePassword({ changePasswordDto, locale }),
        onSuccess: (data) => {
            toast.success(data.message || 'Password changed successfully!');
            logoutMutation.mutate();
        }
    });

    const setPasswordMutation = useMutation({
        mutationFn: ({
            setPasswordDto,
            locale
        }: {
            setPasswordDto: SetPasswordDto;
            locale: string;
        }) => authService.setPassword({ setPasswordDto, locale }),
        onSuccess: (data) => {
            toast.success(data.message || 'Password set successfully!');
            logoutMutation.mutate();
        }
    });

    return {
        register: registerMutation.mutate,
        registerLoading: registerMutation.isPending,
        registerError: registerMutation.error,
        registerIsError: registerMutation.isError,
        resetPassword: resetPasswordMutation.mutate,
        resetPasswordLoading: resetPasswordMutation.isPending,
        resetPasswordError: resetPasswordMutation.error,
        resetPasswordIsError: resetPasswordMutation.isError,
        forgotPassword: forgotPasswordMutation.mutate,
        forgotPasswordLoading: forgotPasswordMutation.isPending,
        forgotPasswordError: forgotPasswordMutation.error,
        forgotPasswordIsError: forgotPasswordMutation.isError,
        forgotPasswordSuccess: forgotPasswordMutation.isSuccess,
        logout: logoutMutation.mutate,
        logoutLoading: logoutMutation.isPending,
        logoutError: logoutMutation.error,
        logoutIsError: logoutMutation.isError,
        logoutDueToInactivity: logoutDueToInactivityMutation.mutate,

        changePassword: changePasswordMutation.mutate,
        changePasswordLoading: changePasswordMutation.isPending,
        changePasswordError: changePasswordMutation.error,
        changePasswordIsError: changePasswordMutation.isError,
        changePasswordIsSuccess: changePasswordMutation.isSuccess,

        setPassword: setPasswordMutation.mutate,
        setPasswordLoading: setPasswordMutation.isPending,
        setPasswordError: setPasswordMutation.error,
        setPasswordIsError: setPasswordMutation.isError,
        setPasswordIsSuccess: setPasswordMutation.isSuccess
    };
}
