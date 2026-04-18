import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';

export interface StreetAutocompleteResult {
    streetName: string;
    buildingNumber?: string;
    postalCode: string;
    cityName: string;
    cantonName: string;
    cantonCode: string;
    fullAddress?: string;
}

export interface LocationAutocompleteResult {
    postalCode: string;
    cityName: string;
    cantonName?: string;
    cantonCode?: string;
}

export interface BuildingNumberResult {
    buildingNumber: string;
}

export const swissAddressService = {
    searchLocations: async (data: {
        postalCode?: string;
        cityName?: string;
    }): Promise<LocationAutocompleteResult[]> => {
        const postalCode = data.postalCode?.trim() || '';
        const cityName = data.cityName?.trim() || '';

        if (postalCode.length < 2 && cityName.length < 2) {
            return [];
        }

        try {
            const params: Record<string, string> = {};

            if (postalCode.length >= 2) {
                params.postalCode = postalCode;
            }

            if (cityName.length >= 2) {
                params.cityName = cityName;
            }

            const response = await api.get<LocationAutocompleteResult[]>(
                '/addresses/swiss/postal-code-or-city-name',
                { params }
            );

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch location autocomplete',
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

    /**
     * Street autocomplete - minimum 2 characters
     */
    streetAutocomplete: async (
        query: string,
        offset: number = 0,
        limit: number = 20,
        postalCode?: string
    ): Promise<StreetAutocompleteResult[]> => {
        if (!query || query.length < 2) {
            return [];
        }

        try {
            const params: any = { query, limit, offset };
            if (postalCode && postalCode.length >= 4) {
                params.postalCode = postalCode;
            }

            const response = await api.get<StreetAutocompleteResult[]>(
                '/addresses/swiss/street-autocomplete',
                { params }
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch street autocomplete',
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

    getStreetsByLocation: async (data: {
        postalCode: string;
        cityName: string;
        cantonCode?: string;
    }): Promise<StreetAutocompleteResult[]> => {
        const postalCode = data.postalCode.trim();
        const cityName = data.cityName.trim();
        const cantonCode = data.cantonCode?.trim();

        if (!postalCode || !cityName) {
            return [];
        }

        try {
            const params: Record<string, string> = {
                postalCode,
                cityName
            };

            if (cantonCode) {
                params.cantonCode = cantonCode;
            }

            const response = await api.get<StreetAutocompleteResult[]>(
                '/addresses/swiss/streets-by-location',
                { params }
            );

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch streets for location',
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

    /**
     * Building numbers autocomplete for a specific street, postal code, and city
     */
    getBuildingNumbers: async (data: {
        streetName: string;
        postalCode: string;
        cityName: string;
    }): Promise<BuildingNumberResult[]> => {
        if (!data.streetName || !data.postalCode || !data.cityName) {
            return [];
        }

        try {
            const response = await api.get<BuildingNumberResult[]>(
                '/addresses/swiss/building-numbers',
                {
                    params: {
                        streetName: data.streetName,
                        postalCode: data.postalCode,
                        cityName: data.cityName
                    }
                }
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch building numbers',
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
