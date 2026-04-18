import { useQuery } from '@tanstack/react-query';
import { settingService } from '@/services/settingService';
import { RestaurantSettingsResponseDto } from '@/types/settings-types';

export interface RestaurantInfo {
    ownerName: string;
    restaurantName: string;
    street: string;
    streetNo: string;
    postalCode: string;
    city: string;
    country: string;
    phone: string;
    email: string;
    website: string;
    facebookLink: string;
    instagramLink: string;
    youtubeLink: string;
    googleMapsEmbedUrl: string;
}

export function useRestaurantInfo() {
    const { data: settings, isLoading } = useQuery<RestaurantSettingsResponseDto>({
        queryKey: ['restaurantSettings'],
        queryFn: () => settingService.getRestaurantSettings(),
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false
    });

    const info: RestaurantInfo = {
        ownerName: settings?.ownerName ?? '',
        restaurantName: settings?.restaurantName ?? '',
        street: settings?.street ?? '',
        streetNo: settings?.streetNo ?? '',
        postalCode: settings?.postalCode ?? '',
        city: settings?.city ?? '',
        country: settings?.country ?? '',
        phone: settings?.phone ?? '',
        email: settings?.email ?? '',
        website: settings?.website ?? '',
        facebookLink: settings?.facebookLink ?? '',
        instagramLink: settings?.instagramLink ?? '',
        youtubeLink: settings?.youtubeLink ?? '',
        googleMapsEmbedUrl: settings?.googleMapsEmbedUrl ?? ''
    };

    const hasInfo = !!(settings?.restaurantName || settings?.phone || settings?.email);

    return { info, isLoading, hasInfo };
}
