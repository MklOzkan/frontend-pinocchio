export interface CreateBasket {
  userId: number;
  productId: number;
  quantity: number;
  note?: string;
  materialsIds: number[] | null;
}


export interface BasketResponseDto {
    id: number;
    userId: number;
    quantity: number;
    note: string;
    product: ProductInBasket;
    materials: MaterialInBasket[];
    totalPrice: number;
}

export interface ProductInBasket {
    id: number;
    name: string;
    price: number;
    description: string;
    isAvailable: boolean;
    allergens: AllergenInBasket[];
    category: CategoryInBasket;
}

export interface CategoryInBasket {
    id: number;
    name: string;
}

export interface MaterialInBasket {
    id: number;
    name: string;
    pricePerUnit: number;
    isAvailable: boolean;
    type: 'ADDABLE';
    allergens: AllergenInBasket[];
    materialCategory: MaterialCategoryInBasket;
}

export interface AllergenInBasket {
    id: number;
    name: string;
    description: string;
}

export interface MaterialCategoryInBasket {
    id: number;
    name: string;
}

// Grouped basket types (for checkout)
export interface GroupedBasketResponse {
    items: BasketResponseDto[];
    bundleGroups: BundleGroupInBasket[];
    campaignItems: CampaignItemInBasket[];
    summary: GroupedBasketSummary;
}

export interface BundleGroupInBasket {
    bundleGroupId: string;
    campaignId: number;
    campaignTitle: string;
    campaignType: string;
    quantity: number;
    originalTotal: number;
    bundlePrice: number;
    materialsTotal: number;
    lineTotal: number;
    savings: number;
    items: (BasketResponseDto & { originalPrice: number })[];
}

export interface CampaignItemInBasket extends BasketResponseDto {
    campaignId: number;
    campaignTitle: string;
    originalPrice: number;
    campaignPrice: number;
    discountType: string | null;
    discountRate: number | null;
    savings: number;
}

export interface GroupedBasketSummary {
    regularTotal: number;
    campaignTotal: number;
    totalSavings: number;
    grandTotal: number;
}