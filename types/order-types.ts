export interface CreateOrderDto {
    customerId: number;
    products: ProductInCreateOrder[];
    totalPrice: number;
    paymentMethodId: number;
    orderType: string;
    note?: string;
    deliveryAddressId?: number;
    isLaterPlanned?: boolean;
    laterPlannedDate?: Date;
    laterPlannedTime?: string; // Format: 'HH:mm' (örn: '14:30')
    campaigns?: OrderCampaignInCreateOrder[];
}

export interface ProductInCreateOrder {
    productId: number;
    quantity: number;
    note?: string;
    materialsIds?: number[];
}

export interface OrderCampaignItemInCreateOrder {
    productId: number;
    materialsIds?: number[];
    note?: string;
}

export interface OrderCampaignInCreateOrder {
    campaignId: number;
    quantity: number;
    bundleGroupId?: string;
    items: OrderCampaignItemInCreateOrder[];
}

export interface UserOrderResponseDto {
    id: number;
    orderNumber: string;
    userId: number;
    totalPrice: number;
    isPaid: boolean;
    orderType: 'PICKUP' | 'DELIVERY';
    products: OrderResponseItem[];
    deliveryTime: number; // ISO 8601 formatında tarih-saat dizgesi
    status: number;
    paymentMethod: PaymentMethodResponseDto;
    note: string;
    createdAt: Date;
    completedAt: Date;
    cancelledAt: Date;
    isLaterPlanned: boolean;
    laterPlannedDate: Date;
    laterPlannedTime: string; // Format: 'HH:mm' (örn: '14:30')
    deliveryAddress?: DeliveryAddressResponseDto; // Optional - sadece DELIVERY tipinde dolu olur
    bundleGroups?: OrderBundleGroup[];
    approvedAt?: Date | null;
    estimatedDeliveryTime?: string | null; // Format: 'HH:mm'
}

export interface OrderResponseItem {
    id: number;
    productId: number;
    productName: string;
    quantity: number;
    basePrice: number;
    orderItemTotalPrice: number;
    note: string;
    materials: Material[];
    // Campaign fields
    isCampaignItem: boolean;
    campaignId: number | null;
    campaignType: string | null;
    campaignPrice: number | null;
    originalPrice: number | null;
    discountType: string | null;
    discountValue: number | null;
    bundleGroupId: string | null;
}

export interface OrderBundleGroup {
    bundleGroupId: string;
    campaignId: number;
    campaignType: string;
    quantity: number;
    items: OrderResponseItem[];
    bundleTotalPrice: number;
    originalTotalPrice: number;
    savings: number;
}

export interface Material {
    materialId: number;
    materialName: string;
    materialType: 'DEFAULT' | 'ADDABLE';
    pricePerUnit: number;
}

export interface PaymentMethodResponseDto {
    id: number;
    type: string;
    name: string;
}

export interface DeliveryAddressResponseDto {
    id: number;
    addressName: string;
    streetName: string;
    buildingNumber: string;
    apartmentNumber?: string;
    postalCode: string;
    localityName: string;
    cantonName?: string;
    countryName: string;
}

export interface PaginatedOrdersResponseDto {
    data: UserOrderResponseDto[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}
