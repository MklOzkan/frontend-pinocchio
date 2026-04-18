import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';
import { Favorite } from '@/types/favorites-type'; 

export const favoritesService = {
    toggleFavorite: async (productId: number): Promise<Favorite> => {
        try {
            const response = await api.post<Favorite>(`/favorites/toggle`, {
                productId
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch products',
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

    getFavoritesByUserId: async (): Promise<Favorite[]> => {
        try {
            const response = await api.get<Favorite[]>(`/favorites/findByUserId`);
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch products',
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
    getAll: async (): Promise<Favorite[]> => {
        try {
            const response = await api.get<Favorite[]>(`/favorites/getAllFavorites`);
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch products',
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
    }
};