import api from '@/lib/axios';
import { PaymentMethodResponse } from '@/types/cart-types';
import { APIError } from '@/types/error-types';
import { CreateOrderDto } from '@/types/order-types';
import { AxiosError } from 'axios';

export const orderService = {
    createOrder: async ({
        orderData,
        locale
    }: {
        orderData: CreateOrderDto;
        locale: string;
    }) => {
        try {
            const response = await api.post('/orders/new-order', orderData, {
                params: { locale }
            });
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

    fetchPaymentMethods: async ({
        locale,
        deliveryType
    }: {
        locale: string;
        deliveryType: string;
    }): Promise<PaymentMethodResponse[]> => {
        try {
            const response = await api.get('/payment-method', {
                params: { deliveryType, locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;
                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch payment methods',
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

    fetchActiveOrders: async ({
        userId,
        locale
    }: {
        userId: number;
        locale: string;
    }) => {
        try {
            const response = await api.get(`/orders/active/${userId}`, {
                params: { locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch active orders',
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

    fetchCompletedOrders: async ({
        userId,
        locale,
        page = 1
    }: {
        userId: number;
        locale: string;
        page?: number;
    }) => {
        try {
            const response = await api.get(`/orders/completed-orders/${userId}`, {
                params: { page, limit: 5, locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch completed orders',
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

    fetchOrderDetails: async ({
        orderId,
        userId,
        locale
    }: {
        orderId: number;
        userId: number;
        locale: string;
    }) => {
        try {
            const response = await api.get(`/orders/details/${orderId}/`, {
                params: { userId, locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch order details',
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
    cancelOrder: async ({
        orderId,
        locale
    }: {
        orderId: number;
        locale: string;
    }): Promise<{ success: boolean; message: string }> => {
        try {
            const response = await api.patch(
                `/orders/cancel-my-order/${orderId}`,
                {},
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
                        'Failed to cancel order',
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