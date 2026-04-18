import api from '@/lib/axios';
import { AuthResponse, ChangePasswordDto, SetPasswordDto } from '@/types/auth-types';
import { APIError } from '@/types/error-types';
import type {
    LoginSchema,
    RegisterSchema
} from '@/utils/validations/auth-schemas';
import { AxiosError } from 'axios';

export interface User {
    id: number;
    kcId: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    avatar?: string;
    isEmailVerified: boolean;
    isActive: boolean;
    hasGoogleAccount: boolean;
    role: string;
}

interface KeycloakCredentials {
    code: string;
    state: string;
    redirectUri: string;
}

export interface RegisterData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
}

export const authService = {
    login: async (credentials: LoginSchema): Promise<AuthResponse> => {
        try {
            const response = await api.post('/auth/login', credentials);

            if (response.status !== 200 && response.status !== 201) {
                throw new APIError(
                    response.data.message || 'Login failed',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;
                console.log('Axios error during login:', apiErrorData);
                let errorMessage = error.response?.data.message;
                if (error.code === 'ECONNREFUSED') {
                    errorMessage =
                        'There is a connection error. Please try again later.';
                }
                throw new APIError(
                    errorMessage || 'Login failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * ✅ Google login via Keycloak Identity Provider
     *
     * Keycloak'tan gelen authorization code'u backend'e gönderiyoruz
     * Backend, Keycloak token endpoint'inden token alıyor
     */
    loginWithGoogle: async (
        credentials: KeycloakCredentials
    ): Promise<AuthResponse> => {
        try {
            const response = await api.post(
                '/auth/google/callback',
                credentials
            );

            if (response.status !== 200 && response.status !== 201) {
                throw new APIError(
                    response.data.message || 'Login failed',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || error.message || 'Login failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    register: async (userData: RegisterSchema): Promise<AuthResponse> => {
        try {
            const response = await api.post('/auth/register', userData);

            if (response.status !== 200 && response.status !== 201) {
                throw new APIError(
                    response.data.message || 'Registration failed',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Registration failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred during registration',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    getMe: async (): Promise<User> => {
        const response = await api.get('/auth/me');
        return response.data;
    },

    logout: async (): Promise<AuthResponse> => {
        const response = await api.post('/auth/logout');
        return response.data;
    },

    refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
        try {
            const response = await api.post('/auth/refresh-token', { refreshToken });

            if (response.status !== 200 && response.status !== 201) {
                throw new APIError(
                    response.data.message || 'Token refresh failed',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Token refresh failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred during token refresh',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    forgotPassword: async (
        email: string,
        locale: string
    ): Promise<{ message: string }> => {
        try {
            const response = await api.post('/auth/forgot-password', {
                email: email,
                locale: locale
            });

            if (response.status !== 200 && response.status !== 201) {
                throw new APIError(
                    response.data.message || 'Failed to send reset email',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                console.log(
                    'Axios error during forgot password:',
                    error.response
                );
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to send reset email',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred while sending reset email',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    resetPassword: async (
        token: string,
        newPassword: string
    ): Promise<{ message: string }> => {
        try {
            const response = await api.post('/auth/reset-password', {
                token,
                newPassword
            });

            if (response.status !== 200 && response.status !== 201) {
                throw new APIError(
                    response.data.message || 'Password reset failed',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Password reset failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred during password reset',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    changePassword: async ({
        changePasswordDto,
        locale
    }: {
        changePasswordDto: ChangePasswordDto;
        locale: string;
    }): Promise<{ message: string }> => {
        try {
            const response = await api.post(
                '/auth/change-password',
                changePasswordDto,
                { params: { locale } }
            );

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to change password',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    setPassword: async ({setPasswordDto, locale}: {
        setPasswordDto: SetPasswordDto;
        locale: string;
    }): Promise<{ message: string }> => {
        try {
            const response = await api.post(
                '/auth/set-password',
                setPasswordDto,
                { params: { locale } }
            );

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to set password',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },
};