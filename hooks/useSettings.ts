"use client";

import { useQueryClient } from '@tanstack/react-query';
import { settingService } from '@/services/settingService';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

export const useSettings = () => {
    const locale = useLocale();

    const date = new Date().toISOString().split('T')[0];

    // Cache settings are handled globally via react-query-client.ts
    // WebSocket 'menu-updated' event triggers cache invalidation when needed
    const {
        data: settings,
        isLoading: isSettingLoading,
        isError: isSettingError,
        refetch: refetchSettings
    } = useQuery({
        queryKey: ['restaurant-settings'],
        queryFn: () => settingService.getRestaurantSettings(),
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000, // 30 minutes
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false

    });


    const {
        data: fetchedClosedDates,
        isLoading: isClosedDatesLoading,
        isError: isClosedDatesError,
        refetch: refetchClosedDates
    } = useQuery({
        queryKey: ['restaurant-closed-dates', locale],
        queryFn: () => settingService.getAllClosedDates(locale),
        enabled: true
    });

    const {
        data: fetchedClosedDateByDate,
        isLoading: isClosedDateByDateLoading,
        isError: isClosedDateByDateError,
        refetch: refetchClosedDateByDate
    } = useQuery({
        queryKey: ['restaurant-closed-date-by-date', date, locale],
        queryFn: () => settingService.getClosedDateByDate({ date, locale }),
        enabled: true
    });




    return {
        // Settings
        settings,
        isSettingLoading,
        isSettingError,
        refetchSettings: refetchSettings,
        // Closed Dates
        fetchedClosedDates,
        isClosedDatesLoading,
        isClosedDatesError,
        refetchClosedDates,
        // Closed Date By Date
        fetchedClosedDateByDate,
        isClosedDateByDateLoading,
        isClosedDateByDateError,
        refetchClosedDateByDate
    };
}
