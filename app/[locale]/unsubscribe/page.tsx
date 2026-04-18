'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';

export default function Unsubcripe() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token') as string | null;

    const {
        data: unsubscribeData,
        error,
        isLoading,
        isError,
        isSuccess
    } = useQuery<{ message: string }>({
        queryKey: ['unsubscribe', token],
        queryFn: () => campaignService.unsubscribe(token || undefined),
        enabled: !!token
    });

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError) {
        return <div>Error: {(error as Error).message}</div>;
    }

    if (isSuccess) {
        return <div>{unsubscribeData?.message}</div>;
    }

    return null;
}
