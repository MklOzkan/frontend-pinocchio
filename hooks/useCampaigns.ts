'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { campaignService } from '@/services/campaignService';
import { CampaignResponse } from '@/types/campaign-types';

// Stable empty array reference to prevent unnecessary re-renders
const EMPTY_CAMPAIGNS: CampaignResponse[] = [];

export function useCampaigns() {
    const locale = useLocale();

    const campaignsQuery = useQuery<CampaignResponse[], Error>({
        queryKey: ['campaigns', locale],
        queryFn: () => campaignService.fetchActiveCampaigns(locale),
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: 1
    });

    return {
        campaigns: campaignsQuery.data ?? EMPTY_CAMPAIGNS,
        isCampaignsLoading: campaignsQuery.isLoading,
        isCampaignsError: campaignsQuery.isError,
        campaignsError: campaignsQuery.error,
        refetchCampaigns: campaignsQuery.refetch
    };
}
