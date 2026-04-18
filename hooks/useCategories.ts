'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesService } from '@/services/categoriesService';
import { toast } from 'sonner';
import CustomToast from '@/component/ui/CustomToast';
import React from 'react';
import { useRouter } from 'next/navigation';
import { Category } from '@/types/category-product-types';

export function useCategories() {
    const queryClient = useQueryClient();
    const router = useRouter();

    const createCategoryMutation = useMutation({
        mutationFn: categoriesService.createCategory,
        onSuccess: (data) => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Category created',
                    description: 'The category has been successfully created.',
                    variant: 'success'
                })
            );
            router.refresh();
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: (error: Error) => {
            console.error('Create category error:', error);
            let errorMessage = 'Failed to create category';

            if (error.message === 'Network Error') {
                errorMessage = 'Network error. Please try again.';
            } else if (error.message === 'Unauthorized') {
                errorMessage = 'You are not authorized to create a category';
            }
            
        }
    });

    const fetchCategoriesMutation = useMutation({
        mutationFn: categoriesService.getCategories,
        onSuccess: (data) => {
            queryClient.setQueryData(['categories'], data);
        },
        onError: (error: Error) => {
            console.error('Fetch categories error:', error);
        }
    });

    const deleteCategoryMutation = useMutation({
        mutationFn: categoriesService.deleteCategory,
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Category deleted',
                    description: 'The category has been successfully deleted.',
                    variant: 'success'
                })
            );
            router.refresh();
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: (error: Error) => {
            console.error('Delete category error:', error);
        }
    });

    const updateCategoryMutation = useMutation({
        mutationFn: ({ categoryId, categoryData }: { categoryId: number; categoryData: Category }) =>
            categoriesService.updateCategory(categoryId, categoryData),
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Category updated',
                    description: 'The category has been successfully updated.',
                    variant: 'success'
                })
            );
            router.refresh();
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
        onError: (error: Error) => {
            console.error('Update category error:', error);
        }
    });

    return {
        createCategory: createCategoryMutation.mutate,
        isCategoryLoading: createCategoryMutation.isPending,
        isCategoryError: createCategoryMutation.isError,
        isCategorySuccess: createCategoryMutation.isSuccess,

        fetchCategories: fetchCategoriesMutation.mutate,
        isFetchCategoriesLoading: fetchCategoriesMutation.isPending,
        isFetchCategoriesError: fetchCategoriesMutation.isError,
        isFetchCategoriesSuccess: fetchCategoriesMutation.isSuccess,
        fetchCategoriesError: fetchCategoriesMutation.error,

        deleteCategory: deleteCategoryMutation.mutate,
        deleteError: deleteCategoryMutation.error,
        isDeleteCategoryLoading: deleteCategoryMutation.isPending,
        isDeleteCategoryError: deleteCategoryMutation.isError,
        isDeleteCategorySuccess: deleteCategoryMutation.isSuccess,

        updateCategory: updateCategoryMutation.mutate,
        updateError: updateCategoryMutation.error,
        isUpdateCategoryLoading: updateCategoryMutation.isPending,
        isUpdateCategoryError: updateCategoryMutation.isError,
        isUpdateCategorySuccess: updateCategoryMutation.isSuccess
    };


}
