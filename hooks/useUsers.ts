'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersService } from '@/services/usersService';
import { UpdateUserParams } from '@/types/user-types';
import { signOut } from 'next-auth/react';
import { toast } from 'sonner';
import React from 'react';
import CustomToast from '@/component/ui/CustomToast';

export function useUsers() {
    const queryClient = useQueryClient();

    const updateUserMutation = useMutation({
        mutationFn: ({ id, userData }: UpdateUserParams) =>
            usersService.updateUser(id, userData),
        onSuccess: () => {
            // Invalidate both query keys to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['userProfile'] });
        }
    });

    const fetchUserQuery = useQuery({
        queryKey: ['userProfile'],
        queryFn: usersService.getUser,
        staleTime: 1000 * 60 * 5 // 5 minutes
    })

    const deleteUserMutation = useMutation({
        mutationFn: usersService.deleteUser,
        onSuccess: async () => {
            // Show custom toast
            toast.custom((toastId) =>
                React.createElement(CustomToast, {
                    id: toastId,
                    title: 'Account Deleted',
                    description: 'Your account has been successfully deleted.',
                    variant: 'success'
                })
            );
            // Invalidate user profile data after deletion
            queryClient.invalidateQueries({ queryKey: ['userProfile'] });
            queryClient.clear();
            localStorage.removeItem('accessToken');
            localStorage.removeItem('cart');
            sessionStorage.clear();
            await signOut({ redirect: true, callbackUrl: '/' });
        }
    });

    return {

        // Query result
        userData: fetchUserQuery.data,
        isFetchUserLoading: fetchUserQuery.isLoading,
        isFetchUserError: fetchUserQuery.isError,
        isFetchUserSuccess: fetchUserQuery.isSuccess,
        errorFetchUser: fetchUserQuery.error,
        refetchUser: fetchUserQuery.refetch,

        // Simple mutation - just return the mutation object
        updateUser: updateUserMutation.mutate,
        isUpdateUserLoading: updateUserMutation.isPending,
        isUpdateUserError: updateUserMutation.isError,
        isUpdateUserSuccess: updateUserMutation.isSuccess,
        errorUpdateUser: updateUserMutation.error,

        deleteUser: deleteUserMutation.mutate,
        isDeleteUserLoading: deleteUserMutation.isPending,
        isDeleteUserError: deleteUserMutation.isError,
        isDeleteUserSuccess: deleteUserMutation.isSuccess,
        errorDeleteUser: deleteUserMutation.error,
    };
}
