'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productsService } from '@/services/productsService';
import { toast } from 'sonner';
import CustomToast from '@/component/ui/CustomToast';
import React from 'react';
import { useRouter } from 'next/navigation';
import { Product, ProductFilter } from '@/types/category-product-types';

export const useProducts = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    const createProductMutation = useMutation({
        mutationFn: productsService.createProduct,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Product created successfully',
                    description: `Product ${data.name} has been created.`,
                    variant: 'success',
                })
            );
            router.refresh();
        },
        onError: (error) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Error creating product',
                    description: `Error creating product: ${error.message}`,
                    variant: 'error',
                })
            );
        }
    });

    const fetchProductsMutation = useMutation({
        mutationFn: productsService.getProducts,
        onSuccess: (data) => {
            queryClient.setQueryData(['products'], data);
        },
        onError: (error) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Error fetching products',
                    description: `Error fetching products: ${error.message}`,
                    variant: 'error',
                })
            );
        }
    });

    const fetchProductByIdMutation = useMutation({
        mutationFn: productsService.getProductById,
        onSuccess: (data) => {
            queryClient.setQueryData(['products', data?.categoryId], data);
        },
        onError: (error) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Error fetching product',
                    description: `Error fetching product: ${error.message}`,
                    variant: 'error',
                })
            );
        }
    });

    const updateProductMutation = useMutation({
        mutationFn: async ({
            productId,
            productData
        }: {
            productId: number;
            productData: Product;
        }) => {
            return productsService.updateProduct(productId, productData);
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Product updated successfully',
                    description: `Product ${data.name} has been updated.`,
                    variant: 'success'
                })
            );
        },
        onError: (error) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Error updating product',
                    description: `Error updating product: ${error.message}`,
                    variant: 'error'
                })
            );
        }
    });

    const deleteProductMutation = useMutation({
        mutationFn: productsService.deleteProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Product deleted successfully',
                    description: `Product has been deleted.`,
                    variant: 'success'
                })
            );
        },
        onError: (error) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Error deleting product',
                    description: `Error deleting product: ${error.message}`,
                    variant: 'error'
                })
            );
        }
    });

    const fetchProductsByFilteringMutation = useMutation({
        mutationFn: (filter?: ProductFilter) =>
            productsService.fetchProductsByFiltering(filter),
        onSuccess: (
            data,
            variables /* variables is the filter you passed to mutate */
        ) => {
            // store under a key that includes the filter so different filters don't collide
            queryClient.setQueryData(['products', variables ?? {}], data);
        },
        onError: (error: any) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Error fetching products',
                    description: `Error fetching products: ${
                        error?.message ?? 'Unknown'
                    }`,
                    variant: 'error'
                })
            );
        }
    });

    return {
        createProduct: createProductMutation.mutate,
        isCreateProductLoading: createProductMutation.isPending,
        isProductLoading: createProductMutation.isPending,
        isProductError: createProductMutation.isError,
        productError: createProductMutation.error,
        isProductSuccess: createProductMutation.isSuccess,

        fetchProducts: fetchProductsMutation.mutate,
        isFetchProductsLoading: fetchProductsMutation.isPending,
        isFetchProductsError: fetchProductsMutation.isError,
        fetchProductsError: fetchProductsMutation.error,
        isFetchProductsSuccess: fetchProductsMutation.isSuccess,

        fetchProductById: fetchProductByIdMutation.mutate,
        isFetchProductByIdLoading: fetchProductByIdMutation.isPending,
        isFetchProductByIdError: fetchProductByIdMutation.isError,
        fetchProductByIdError: fetchProductByIdMutation.error,
        isFetchProductByIdSuccess: fetchProductByIdMutation.isSuccess,

        updateProduct: updateProductMutation.mutate,
        isUpdateProductLoading: updateProductMutation.isPending,
        isUpdateProductError: updateProductMutation.isError,
        updateProductError: updateProductMutation.error,
        isUpdateProductSuccess: updateProductMutation.isSuccess,

        deleteProduct: deleteProductMutation.mutate,
        isDeleteProductLoading: deleteProductMutation.isPending,
        isDeleteProductError: deleteProductMutation.isError,
        deleteProductError: deleteProductMutation.error,
        isDeleteProductSuccess: deleteProductMutation.isSuccess,

        fetchProductsByFiltering: fetchProductsByFilteringMutation.mutate,
        isFetchProductsByFilteringLoading: fetchProductsByFilteringMutation.isPending,
        isFetchProductsByFilteringError: fetchProductsByFilteringMutation.isError,
        fetchProductsByFilteringError: fetchProductsByFilteringMutation.error,
        fetchProductsSuccess: fetchProductsByFilteringMutation.isSuccess
    };
};
