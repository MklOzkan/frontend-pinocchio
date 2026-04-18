export interface CampaignItemResponse {
    productId: number;
    productName: string;
    productDescription: string;
    productImage: string;
    originalPrice: number;
    discountType: 'RATE' | 'FIXED' | null;
    discountRate: number | null;
    campaignPrice: number;
    sortOrder: number;
}

export interface CampaignBundleInfo {
    originalTotal: number;
    bundlePrice: number;
    savings: number;
}

export interface CampaignResponse {
    id: number;
    campaignType: 'BUNDLE' | 'CATEGORY' | 'PRODUCT';
    imageUrl: string | null;
    startDate: string;
    endDate: string;
    activeStartTime: string | null;
    activeEndTime: string | null;
    title: string;
    description: string;
    bundleInfo: CampaignBundleInfo | null;
    items: CampaignItemResponse[];
}

export interface CampaignForProduct {
    campaignId: number;
    campaignTitle: string;
    campaignPrice: number;
    discountType: 'RATE' | 'FIXED' | null;
    discountRate: number | null;
    originalPrice: number;
}
