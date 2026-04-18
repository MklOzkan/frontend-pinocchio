'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { reservationService } from '@/services/reservationService';
import { Reservation, ReservationStatus } from '@/types/reservation-types';
import ReservationList from '@/component/protected-components/my-reservations-components/ReservationList';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function StorniertReservationsPage() {
    const { data: session, status } = useRequireAuth();
    const t = useTranslations('myReservations');

    const userId = session?.customerId;

    const { data: reservations, isLoading } = useQuery<Reservation[]>({
        queryKey: ['reservations', userId, ReservationStatus.CANCELLED],
        queryFn: () =>
            reservationService.getReservations(userId!, {
                status: ReservationStatus.CANCELLED
            }),
        enabled: !!userId && status === 'authenticated'
    });

    if (status === 'loading') {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B4513]"></div>
            </div>
        );
    }

    if (status !== 'authenticated' || !userId) {
        return null;
    }

    return (
        <ReservationList
            reservations={reservations || []}
            isLoading={isLoading}
            emptyMessage={t('empty.cancelled')}
        />
    );
}
