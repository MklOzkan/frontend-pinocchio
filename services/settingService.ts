import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';
import { ClosedDateResponseDto, RestaurantSettingsResponseDto } from '@/types/settings-types';

export const settingService = {
    getRestaurantSettings: async (): Promise<RestaurantSettingsResponseDto> => {
        try {
            const response = await api.get(
                '/restaurant-settings/get-restaurant-settings'
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch restaurant settings',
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

    getAllClosedDates: async (locale?: string): Promise<ClosedDateResponseDto[]> => {
        try {
            const response = await api.get(
                '/restaurant-settings/all-closed-dates',
                { params: { locale } }
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch closed dates',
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
    getClosedDateByDate: async ({ date, locale }: { date: string; locale?: string }): Promise<ClosedDateResponseDto | null> => {
        try {
            const response = await api.get(
                `/restaurant-settings/closed-date-by-date/${date}`, 
                {params: { locale }}
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch closed date',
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