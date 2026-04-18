'use client';

import React, {
    createContext,
    useContext,
    useCallback,
    useMemo,
    useState
} from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useBasket } from '@/hooks/useBasket';
import { useCart } from '@/contexts/CartContext';
import { CampaignResponse, CampaignForProduct } from '@/types/campaign-types';
import { MaterialInBasket } from '@/types/cart-types';
import { useAppAuth } from '@/hooks/useAppAuth';

interface BundleConfirmItem {
    productId: number;
    materialsIds: number[];
    note: string;
    materials: MaterialInBasket[];
}

interface CampaignContextType {
    campaigns: CampaignResponse[];
    isLoading: boolean;
    getCampaignForProduct: (productId: number) => CampaignForProduct | null;
    addCampaignToBasket: (campaign: CampaignResponse) => void;
    isAddingToBasket: boolean;
    bundleToCustomize: CampaignResponse | null;
    closeBundleModal: () => void;
    confirmBundleAdd: (items: BundleConfirmItem[]) => void;
}

// Stable empty map to prevent unnecessary re-renders when no campaigns
const EMPTY_MAP = new Map<number, CampaignForProduct>();

// Default context value (safe fallback - no throw when used outside provider)
const defaultContextValue: CampaignContextType = {
    campaigns: [],
    isLoading: false,
    getCampaignForProduct: () => null,
    addCampaignToBasket: () => {},
    isAddingToBasket: false,
    bundleToCustomize: null,
    closeBundleModal: () => {},
    confirmBundleAdd: () => {}
};

const CampaignContext = createContext<CampaignContextType>(defaultContextValue);

export function CampaignProvider({ children }: { children: React.ReactNode }) {
    const { campaigns, isCampaignsLoading } = useCampaigns();
    const { customerId, hasFreshAccessToken } = useAppAuth();
    const t = useTranslations('campaign');
    const userId =
        typeof customerId === 'number' ? Number(customerId) : undefined;
    const {
        addCampaignToBasket: addCampaignMutation,
        isAddCampaignToBasketLoading
    } = useBasket(userId);

    // Bundle customization state
    const [bundleToCustomize, setBundleToCustomize] =
        useState<CampaignResponse | null>(null);

    // Build a product-to-campaign lookup map for O(1) access
    const productCampaignMap = useMemo(() => {
        if (!campaigns || campaigns.length === 0) return EMPTY_MAP;

        const map = new Map<number, CampaignForProduct>();
        for (const campaign of campaigns) {
            // PRODUCT and CATEGORY campaigns have per-product discount info
            // BUNDLE campaigns are priced as a whole, not per-product
            if (
                campaign.campaignType === 'PRODUCT' ||
                campaign.campaignType === 'CATEGORY'
            ) {
                for (const item of campaign.items) {
                    if (!map.has(item.productId)) {
                        map.set(item.productId, {
                            campaignId: campaign.id,
                            campaignTitle: campaign.title,
                            campaignPrice: item.campaignPrice,
                            discountType: item.discountType,
                            discountRate: item.discountRate,
                            originalPrice: item.originalPrice
                        });
                    }
                }
            }
        }

        return map;
    }, [campaigns]);

    const getCampaignForProduct = useCallback(
        (productId: number): CampaignForProduct | null => {
            return productCampaignMap.get(productId) || null;
        },
        [productCampaignMap]
    );

    const { addBundleToCart } = useCart();

    const addCampaignToBasket = useCallback(
        (campaign: CampaignResponse) => {
            // For BUNDLE campaigns, open customization modal (login not required)
            if (campaign.campaignType === 'BUNDLE') {
                setBundleToCustomize(campaign);
                return;
            }

            // For PRODUCT/CATEGORY campaigns, login required (backend API)
            if (!hasFreshAccessToken || !userId) {
                toast.error(t('loginRequired'));
                return;
            }

            const items = campaign.items.map((item) => ({
                productId: item.productId
            }));

            addCampaignMutation({
                campaignId: campaign.id,
                userId,
                quantity: 1,
                items
            });
        },
        [addCampaignMutation, hasFreshAccessToken, t, userId]
    );

    const closeBundleModal = useCallback(() => {
        setBundleToCustomize(null);
    }, []);

    const confirmBundleAdd = useCallback(
        (items: BundleConfirmItem[]) => {
            if (!bundleToCustomize) return;

            const campaign = bundleToCustomize;
            const bundlePrice = campaign.bundleInfo?.bundlePrice || 0;
            const originalTotal = campaign.bundleInfo?.originalTotal || 0;

            // addBundleToCart handles both logged-in (API) and non-logged-in (localStorage)
            addBundleToCart(
                campaign.id,
                bundlePrice,
                originalTotal,
                items.map((item) => {
                    const campaignItem = campaign.items.find(
                        (ci) => ci.productId === item.productId
                    );
                    return {
                        productId: item.productId,
                        name: campaignItem?.productName || '',
                        price: campaignItem?.originalPrice || 0,
                        image: campaignItem?.productImage,
                        description: campaignItem?.productDescription,
                        materialsIds: item.materialsIds,
                        materials: item.materials,
                        note: item.note
                    };
                })
            );

            setBundleToCustomize(null);
        },
        [bundleToCustomize, addBundleToCart]
    );

    const value: CampaignContextType = useMemo(
        () => ({
            campaigns,
            isLoading: isCampaignsLoading,
            getCampaignForProduct,
            addCampaignToBasket,
            isAddingToBasket: isAddCampaignToBasketLoading,
            bundleToCustomize,
            closeBundleModal,
            confirmBundleAdd
        }),
        [
            campaigns,
            isCampaignsLoading,
            getCampaignForProduct,
            addCampaignToBasket,
            isAddCampaignToBasketLoading,
            bundleToCustomize,
            closeBundleModal,
            confirmBundleAdd
        ]
    );

    return (
        <CampaignContext.Provider value={value}>
            {children}
        </CampaignContext.Provider>
    );
}

export function useCampaignContext(): CampaignContextType {
    return useContext(CampaignContext);
}
