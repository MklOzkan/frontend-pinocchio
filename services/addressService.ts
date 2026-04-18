import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';
import { CreateAddressDto, AddressResponseDto } from '@/types/address-types';

export const addressService = {
    createAddress: async ({
        addressData,
        locale
    }: {
        addressData: CreateAddressDto;
        locale: string;
    }): Promise<AddressResponseDto> => {
        try {
            const response = await api.post<AddressResponseDto>(
                '/addresses/NewAddress',
                addressData,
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
    fetchAddresses: async ({
        customerId,
        locale
    }: {
        customerId: number;
        locale: string;
    }): Promise<AddressResponseDto[]> => {
        try {
            const response = await api.get<{
                status: string;
                data: AddressResponseDto[];
            }>(`/addresses/GetAll/${customerId}`, {
                params: { locale }
            });
            return response.data.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch addresses',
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
    deleteAddress: async ({
        addressId,
        locale,
        userId
    }: {
        addressId: number;
        locale: string;
        userId: number;
    }): Promise<{ message: string }> => {
        try {
            const response = await api.delete<{ message: string }>(
                `/addresses/${addressId}/DeleteAddress`,
                {
                    params: { locale, userId }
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
                        'Failed to delete address',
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
    editAddress: async ({
        addressId,
        addressData,
        locale
    }: {
        addressId: number;
        addressData: CreateAddressDto;
        locale: string;
    }): Promise<AddressResponseDto> => {
        try {
            const response = await api.put<AddressResponseDto>(
                `/addresses/${addressId}/Update/Address`,
                addressData,
                {
                    params: { locale }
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
                        'Failed to edit address',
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

    SetDefaultAddress: async ({
        addressId,
        locale,
        userId
    }: {
        addressId: number;
        locale: string;
        userId: number;
    }): Promise<{ status: string; message: string; data: any }> => {
        try {
            const response = await api.put<{ status: string; message: string; data: any }>(
                `/addresses/${addressId}/SetDefaultAddress`,
                {},
                {
                    params: { locale, userId }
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
                        'Failed to set default address',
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
    fetchAddressById: async ({
        addressId,
    }: {
        addressId: number;
    }): Promise<AddressResponseDto> => {
        try {
            const response = await api.get<{
                status: string;
                data: AddressResponseDto;
            }>(`/addresses/${addressId}/GetAddressById`);
            return response.data.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch address by ID',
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
