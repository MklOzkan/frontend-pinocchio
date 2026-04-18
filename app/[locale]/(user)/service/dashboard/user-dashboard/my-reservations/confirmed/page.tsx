'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { reservationService } from '@/services/reservationService';
import { Reservation, ReservationStatus } from '@/types/reservation-types';
import ReservationList from '@/component/protected-components/my-reservations-components/ReservationList';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function BestaetigtReservationsPage() {
    const { data: session, status } = useRequireAuth();
    const router = useRouter();
    const queryClient = useQueryClient();
    const t = useTranslations('myReservations');
    const locale = useLocale();

    const userId = session?.customerId;

    const { data: reservations, isLoading } = useQuery<Reservation[]>({
        queryKey: ['completed_reservations', userId],
        queryFn: () =>
            reservationService.getReservations(userId!, {
                status: ReservationStatus.CONFIRMED
            }),
        enabled: !!userId && status === 'authenticated'
    });

    const cancelMutation = useMutation({
        mutationFn: (reservationId: number) =>
            reservationService.cancelReservation({
                userId: userId!,
                reservationId,
                locale
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['completed_reservations', userId]
            });
        },
        onError: (error) => {
            console.error('Error cancelling reservation:', error);
            alert(t('cancelError'));
        }
    });

    const handleEdit = (reservation: Reservation) => {
        router.push(
            `/${locale}/service/dashboard/user-dashboard/my-reservations/edit/${reservation.id}`
        );
    };

    const handleCancel = (reservation: Reservation) => {
        if (confirm(t('confirmCancel'))) {
            cancelMutation.mutate(Number(reservation.id));
        }
    };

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
            isLoading={isLoading || cancelMutation.isPending}
            onEdit={handleEdit}
            onCancel={handleCancel}
            emptyMessage={t('empty.confirmed')}
        />
    );
}
