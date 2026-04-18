import api from '@/lib/axios';
import { Product, ProductFilter, ProductResponseForUser } from '@/types/category-product-types';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';

export const productsService = {
    getProducts: async ({
        locale
    }: {
        locale: string;
    }): Promise<ProductResponseForUser[]> => {
        try {
            const response = await api.get('/Products/GetAllProducts', {
                params: { locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch products',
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

    getPrioritizedProducts: async ({
        locale
    }: {
        locale: string;
    }): Promise<ProductResponseForUser[]> => {
        try {
            const response = await api.get(
                '/Products/GetAllPrioritizedProducts',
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
                        'Failed to fetch prioritized products',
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

    getProductById: async (productId: number): Promise<Product> => {
        try {
            const response = await api.get(`/Products/${productId}`);
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch product',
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

    createProduct: async (productData: Product): Promise<Product> => {
        try {
            const response = await api.post(
                '/Products/AddProduct',
                productData
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to create product',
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

    deleteProduct: async (productId: number): Promise<void> => {
        try {
            await api.delete(`/Products/${productId}`);
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to delete product',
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

    updateProduct: async (
        productId: number,
        productData: Product
    ): Promise<Product> => {
        try {
            const response = await api.put(
                `/Products/${productId}`,
                productData
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to update product',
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

    fetchProductsByFiltering: async (
        filter?: ProductFilter
    ): Promise<Product[]> => {
        try {
            const params: Record<string, any> = {};
            if (!filter) {
                // no filters -> get all
            } else {
                if (filter.id != null) params.id = filter.id;
                if (filter.name) params.name = filter.name;
                if (filter.isActive != null) params.isActive = filter.isActive;
                if (filter.minPrice != null) params.minPrice = filter.minPrice;
                if (filter.maxPrice != null) params.maxPrice = filter.maxPrice;
                if (filter.category != null) params.category = filter.category;
            }

            const response = await api.get(`/Products/GetAllProducts`, {
                params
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

    searchProducts: async (searchDto: {
        query?: string;
        minPrice?: number;
        maxPrice?: number;
        includeDescription?: boolean;
        locale?: string;
    }): Promise<ProductResponseForUser[]> => {
        try {
            const response = await api.get('/Products/search', {
                params: searchDto
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;
                throw new APIError(
                    apiErrorData?.message || 'Failed to search products',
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

    getFavorites: async ({
        userId,
        locale
    }: {
        userId: number;
        locale: string;
    }): Promise<{hasFavorites: boolean, products: ProductResponseForUser[]}> => {
        try {
            const response = await api.get(`/Products/user-favorites/${Number(userId)}`, {
                params: { locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch products',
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