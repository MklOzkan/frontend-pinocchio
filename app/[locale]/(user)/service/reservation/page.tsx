'use client';

import React from 'react';
import { useScreenSize } from '@/hooks/useScreenSize';
import ReservationForm from '@/component/public-components/reservation-components/ReservationForm';
import { usersService } from '@/services/usersService';
import { useQuery } from '@tanstack/react-query';
import { UserResponse } from '@/types/user-types';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function ReservationPage() {
    const { customerId, isAuthenticated, status } = useAppAuth();
    const { width } = useScreenSize();

    const userId = customerId ?? undefined;

    const { data: userData, isLoading: isLoadingUser } = useQuery<
        UserResponse,
        Error
    >({
        queryKey: ['user', userId, status],
        queryFn: () => usersService.getUser(),
        enabled: !!userId && isAuthenticated
    });

    // Show loading state while checking authentication
    if (width === 0 || isLoadingUser) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return <ReservationForm userProfile={userData ?? null} />;
}
