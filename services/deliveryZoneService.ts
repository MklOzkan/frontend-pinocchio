import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';
import { DeliveryZoneResponseDto } from '@/types/delivery-zone-types';

export const deliveryZoneService = {
    getAllZonesForCustomers: async (locale: string = 'de'): Promise<DeliveryZoneResponseDto[]> => {
        try {
            const response = await api.get<{ data: DeliveryZoneResponseDto[]; status: number }>(
                '/active-served-zones/GetAllForCustomers',
                {
                    headers: {
                        'Accept-Language': locale
                    }
                }
            );
            return response.data.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch delivery zones',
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

    getZoneByPostalCode: async (
        postalCode: string,
        cityName: string,
        locale: string = 'de'
    ): Promise<DeliveryZoneResponseDto | null> => {
        try {
            const response = await api.get<{ success: boolean; data: DeliveryZoneResponseDto | Record<string, never>; status: number }>(
                '/active-served-zones/GetByPostalCode',
                {
                    params: { postalCode, cityName },
                    headers: {
                        'Accept-Language': locale
                    }
                }
            );

            // If data is empty object, return null
            if (!response.data.success || Object.keys(response.data.data).length === 0) {
                return null;
            }

            return response.data.data as DeliveryZoneResponseDto;
        } catch (error) {
            if (error instanceof AxiosError) {
                // 404 means zone not found - this is expected behavior
                if (error.response?.status === 404) {
                    return null;
                }

                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch delivery zone',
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
