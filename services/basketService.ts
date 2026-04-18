import api from '@/lib/axios';
import { BasketResponseDto, CreateBasket } from '@/types/basket-types';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';

export const basketService = {
    createBasket: async (basketData: CreateBasket): Promise<void> => {
        try {
            await api.post<void>('/basket/add', basketData);
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to create basket',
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

    createMultipleBaskets: async (userId: number, basketsData: CreateBasket[]): Promise<void> => {
        try {
            await api.post<void>(
                `/basket/add-multiple/${userId}`,
                basketsData
            );
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to create multiple baskets',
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

    fetchAllBaskets: async (userId: number, locale: string): Promise<BasketResponseDto[]> => {
        try {
            const response = await api.get<BasketResponseDto[]>(`/basket/user/${userId}`, {
                params: { locale }
            });
            return response?.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;
                
                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch baskets',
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

    deleteBasketItem: async (basketId: number): Promise<void> => {
        try {
            await api.delete(`/basket/${basketId}`);
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to delete basket item',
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

    clearBasket: async (userId: number): Promise<void> => {
        try {
            await api.delete<void>(`/basket/clear/${userId}`);
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to clear basket',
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

    updateBasketItem: async ({ basketId, note, locale, userId }: { basketId: number; note: string; locale: string; userId: number }): Promise<void> => {
        try {
            await api.put(`/basket/update-note/${basketId}/user/${userId}`, { note }, {
                params: { locale },
            });
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to update basket item',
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

    updateBasketQuantity: async ({ basketId, quantity, locale, userId }: { basketId: number; quantity: number; locale: string; userId: number }): Promise<void> => {
        try {
            await api.put(`/basket/update-quantity/${basketId}/user/${userId}`, { quantity }, {
                params: { locale },
            });
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to update basket item quantity',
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
