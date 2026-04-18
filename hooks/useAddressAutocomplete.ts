'use client';

import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { swissAddressService } from '@/services/swissAddressService';
import { useDebounce } from '@/hooks/useDebounce';

export function useLocationAutocomplete(postalCode: string, cityName: string) {
    const debouncedPostalCode = useDebounce(postalCode || '', 300);
    const debouncedCityName = useDebounce(cityName || '', 300);
    const enabled =
        debouncedPostalCode.trim().length >= 2 ||
        debouncedCityName.trim().length >= 2;

    return useQuery({
        queryKey: [
            'location-autocomplete',
            debouncedPostalCode,
            debouncedCityName
        ],
        queryFn: () =>
            swissAddressService.searchLocations({
                postalCode: debouncedPostalCode || undefined,
                cityName: debouncedCityName || undefined
            }),
        enabled,
        staleTime: 1000 * 60 * 30 // 30 minutes
    });
}

export function useStreetsByLocation(data: {
    postalCode: string;
    cityName: string;
    cantonCode?: string;
}) {
    const { postalCode, cityName, cantonCode } = data;
    const enabled = Boolean(postalCode && cityName);

    return useQuery({
        queryKey: [
            'streets-by-location',
            postalCode,
            cityName,
            cantonCode || ''
        ],
        queryFn: () =>
            swissAddressService.getStreetsByLocation({
                postalCode,
                cityName,
                cantonCode
            }),
        enabled,
        staleTime: 1000 * 60 * 30 // 30 minutes
    });
}

export function useStreetAutocomplete(query: string, postalCode?: string) {
    const debouncedQuery = useDebounce(query, 300);
    const debouncedPostalCode = useDebounce(postalCode || '', 300);

    return useInfiniteQuery({
        queryKey: ['street-autocomplete', debouncedQuery, debouncedPostalCode],
        queryFn: ({ pageParam = 0 }) =>
            swissAddressService.streetAutocomplete(
                debouncedQuery,
                pageParam,
                20,
                debouncedPostalCode || undefined
            ),
        getNextPageParam: (lastPage, allPages) => {
            // If we got less than 20 results, there are no more pages
            if (lastPage.length < 20) return undefined;
            // Return the offset for the next page
            return allPages.length * 20;
        },
        enabled: debouncedQuery.length >= 2,
        staleTime: 1000 * 60 * 30, // 30 minutes
        initialPageParam: 0
    });
}

export function useBuildingNumbers(data: {
    streetName: string;
    postalCode: string;
    cityName: string;
}) {
    const { streetName, postalCode, cityName } = data;
    const enabled = Boolean(streetName && postalCode && cityName);

    return useQuery({
        queryKey: ['building-numbers', streetName, postalCode, cityName],
        queryFn: () =>
            swissAddressService.getBuildingNumbers({
                streetName,
                postalCode,
                cityName
            }),
        enabled,
        staleTime: 1000 * 60 * 30 // 30 minutes
    });
}
