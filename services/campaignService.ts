import api from '@/lib/axios';
import { CampaignResponse } from '@/types/campaign-types';
import { GroupedBasketResponse } from '@/types/basket-types';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';

export const campaignService = {
    fetchActiveCampaigns: async (locale: string): Promise<CampaignResponse[]> => {
        try {
            const response = await api.get<CampaignResponse[]>('/public-campaigns', {
                params: { locale }
            });
            return response?.data || [];
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch campaigns',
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

    addCampaignToBasket: async (data: {
        campaignId: number;
        userId: number;
        quantity: number;
        items: { productId: number; materialsIds?: number[]; note?: string }[];
    }): Promise<void> => {
        try {
            await api.post<void>('/basket/add-campaign', data);
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to add campaign to basket',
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

    fetchGroupedBasket: async (userId: number): Promise<GroupedBasketResponse> => {
        try {
            const response = await api.get(`/basket/grouped/user/${userId}`);
            return response?.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch grouped basket',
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

    updateBundleQuantity: async (data: {
        bundleGroupId: string | number;
        userId: number;
        quantity: number;
    }): Promise<void> => {
        try {
            await api.put(
                `/basket/update-bundle-quantity/${data.bundleGroupId}/user/${data.userId}`,
                { quantity: data.quantity }
            );
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to update bundle quantity',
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

    removeBundle: async (data: {
        bundleGroupId: string | number;
        userId: number;
    }): Promise<void> => {
        try {
            await api.delete(
                `/basket/remove-bundle/${data.bundleGroupId}/user/${data.userId}`
            );
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to remove bundle from basket',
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

    unsubscribe: async (token?: string): Promise<{ message: string }> => {
        try {
            const response = await api.get('/campaign-email/unsubscribe', { params: { token } });
            return response?.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to unsubscribe',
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
