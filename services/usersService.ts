import api from '@/lib/axios';
import { AxiosError } from 'axios';
import { UserFormValues, UserResponse } from '@/types/user-types';
import { APIError } from '@/types/error-types';

export const usersService = {
    getUser: async (): Promise<UserResponse> => {
        try {
            const response = await api.get(`/users/getProfile`);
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
            // ✅ Handle Axios errors properly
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

            // Re-throw if it's already our custom error
            if (error instanceof APIError) {
                throw error;
            }

            // Handle any other errors
            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    updateUser: async (
        id: number,
        userData: UserFormValues
    ): Promise<UserResponse> => {
        try {
            const response = await api.put(`/users/update/${id}`, userData);
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || error.message || 'Update failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            // Re-throw if it's already our custom error
            if (error instanceof APIError) {
                throw error;
            }

            // Handle any other errors
            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    deleteUser: async (id: number): Promise<void> => {
        try {
            const response = await api.delete(`/users/${id}`);
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || error.message || 'Update failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            // Re-throw if it's already our custom error
            if (error instanceof APIError) {
                throw error;
            }

            // Handle any other errors
            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    }
};
