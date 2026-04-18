'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reservationService } from '@/services/reservationService';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';

// Query keys
export const reservationKeys = {
    all: ['reservations'] as const,
    list: () => [...reservationKeys.all, 'list'] as const,
    timeSlots: (date: string) =>
        [...reservationKeys.all, 'timeSlots', date] as const
};

export function useReservation() {
    const queryClient = useQueryClient();
    const t = useTranslations();
    const router = useRouter();
    const locale =  useLocale();

    // Create reservation mutation
    const createReservationMutation = useMutation({
        mutationFn: reservationService.createReservation,
        onSuccess: (data) => {
            // Invalidate and refetch reservations
            queryClient.invalidateQueries({ queryKey: reservationKeys.list() });

            queryClient.setQueryData(['completedReservation'], data);

            router.push(`/${locale}/reservation-completed`);
        }
    });

    // Get available time slots query
    const useAvailableTimeSlots = (date: string) => {
        return useQuery({
            queryKey: reservationKeys.timeSlots(date),
            queryFn: () => reservationService.getAvailableTimeSlots(date),
            enabled: !!date,
            staleTime: 5 * 60 * 1000 // 5 minutes
        });
    };
    return {
        // Mutations
        createReservation: createReservationMutation.mutate,
        createReservationAsync: createReservationMutation.mutateAsync,
        isCreating: createReservationMutation.isPending,
        createError: createReservationMutation.error,
        isCreateError: createReservationMutation.isError,
        isCreateSuccess: createReservationMutation.isSuccess,

        // Queries
        useAvailableTimeSlots,

        // Utilities
        reset: createReservationMutation.reset
    };
}
