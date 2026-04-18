'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import CustomToast from '@/component/ui/CustomToast';
import React from 'react';
import { useRouter } from 'next/navigation';
import { Category } from '@/types/category-product-types';
import { addressService } from '@/services/addressService';
import { useLocale } from 'next-intl';

export function useAddresses(userId?: number) {
    const queryClient = useQueryClient();
    const router = useRouter();
    const locale = useLocale();
    const customerId = userId || 0;

    const fetchAddressesQuery = useQuery({
        queryKey: ['addresses', customerId, locale],
        queryFn: () => addressService.fetchAddresses({ customerId, locale }),
        enabled: !!customerId && customerId > 0, // Only fetch if customerId exists
        staleTime: 1000 * 60 * 5 // 5 minutes
    });

    const createAddressMutation = useMutation({
        mutationFn: addressService.createAddress,
        onSuccess: () => {
            router.refresh();
            queryClient.invalidateQueries({
                queryKey: ['addresses', customerId, locale]
            });
        }
    });

    const editAddressMutation = useMutation({
        mutationFn: addressService.editAddress,
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Address updated',
                    description: 'The address has been successfully updated.',
                    variant: 'success'
                })
            );
            router.refresh();
            queryClient.invalidateQueries({
                queryKey: ['addresses', customerId, locale]
            });
        },
        onError: (error: Error) => {
            console.error('Edit address error:', error);
            let errorMessage = 'Failed to edit address';

            if (error.message === 'Network Error') {
                errorMessage = 'Network error. Please try again.';
            } else if (error.message === 'Unauthorized') {
                errorMessage = 'You are not authorized to edit this address';
            }

            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Address update failed',
                    description: errorMessage,
                    variant: 'error'
                })
            );
        }
    });

    const deleteAddressMutation = useMutation({
        mutationFn: addressService.deleteAddress,
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Address deleted',
                    description: 'The address has been successfully deleted.',
                    variant: 'success'
                })
            );
            router.refresh();
            queryClient.invalidateQueries({
                queryKey: ['addresses', customerId, locale]
            });
        },
        onError: (error: Error) => {
            console.error('Delete address error:', error);
            let errorMessage = 'Failed to delete address';

            if (error.message === 'Network Error') {
                errorMessage = 'Network error. Please try again.';
            } else if (error.message === 'Unauthorized') {
                errorMessage = 'You are not authorized to delete this address';
            }

            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Address deletion failed',
                    description: errorMessage,
                    variant: 'error'
                })
            );
        }
    });

    const setDefaultAddressMutation = useMutation({
        mutationFn: addressService.SetDefaultAddress,
        onSuccess: () => {
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Default address set',
                    description: 'The address has been successfully set as default.',
                    variant: 'success'
                })
            );
            router.refresh();
            queryClient.invalidateQueries({
                queryKey: ['addresses', customerId, locale]
            });
        },
        onError: (error: Error) => {
            console.error('Set default address error:', error);
            let errorMessage = 'Failed to set default address';

            if (error.message === 'Network Error') {
                errorMessage = 'Network error. Please try again.';
            } else if (error.message === 'Unauthorized') {
                errorMessage = 'You are not authorized to set this address as default';
            }

            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Set default address failed',
                    description: errorMessage,
                    variant: 'error'
                })
            );
        }
    });

    return {
        createAddress: createAddressMutation.mutate,
        isCreateSuccess: createAddressMutation.isSuccess,
        isCreateLoading: createAddressMutation.isPending,
        isCreateError: createAddressMutation.isError,
        errorCreate: createAddressMutation.error,

        addresses: fetchAddressesQuery.data,
        isFetchAddressesLoading: fetchAddressesQuery.isLoading,
        isFetchAddressesError: fetchAddressesQuery.isError,
        isFetchAddressesSuccess: fetchAddressesQuery.isSuccess,
        errorFetchAddresses: fetchAddressesQuery.error,
        refetchAddresses: fetchAddressesQuery.refetch,

        editAddress: editAddressMutation.mutate,
        isEditSuccess: editAddressMutation.isSuccess,
        isEditLoading: editAddressMutation.isPending,
        isEditError: editAddressMutation.isError,
        errorEdit: editAddressMutation.error,

        deleteAddress: deleteAddressMutation.mutate,
        isDeleteSuccess: deleteAddressMutation.isSuccess,
        isDeleteLoading: deleteAddressMutation.isPending,
        isDeleteError: deleteAddressMutation.isError,
        errorDelete: deleteAddressMutation.error,

        setDefaultAddress: setDefaultAddressMutation.mutate,
        isSetDefaultSuccess: setDefaultAddressMutation.isSuccess,
        isSetDefaultLoading: setDefaultAddressMutation.isPending,
        isSetDefaultError: setDefaultAddressMutation.isError,
        errorSetDefault: setDefaultAddressMutation.error
    };
}
