export interface CartItem {
    id: string;
    productId: number;
    name: string;
    price: number;
    basePrice: number;
    quantity: number;
    image?: string;
    note: string;
    description?: string;
    categoryId?: number;
    materialsIds?: number[];
    materials?: MaterialInBasket[];
    campaignId?: number;
    bundleGroupId?: string;
}

export interface CartItemResponse {
    id: string;
    productId: number;
    name: string;
    price: number;
    basePrice: number;
    quantity: number;
    image?: string;
    note: string;
    description?: string;
    categoryId?: number;
    materials?: MaterialInBasket[];
}

export interface CartStateResponse {
    items: CartItemResponse[];
    total: number;
    itemCount: number;
}

export interface CartState {
    items: CartItem[];
    total: number;
    itemCount: number;
}

export interface OrderState {
    cartItems: CartItem[];
    orderType: 'delivery' | 'pickup';
    total: number;
    specialInstructions?: string;
}

export interface MaterialInBasket {
    id: number;
    name: string;
    pricePerUnit: number;
    isAvailable: boolean;
    type: 'ADDABLE';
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

export interface PaymentMethodResponse {
    id: number;
    type: string;
    deliveryTypes: string[];
    isActive: boolean;
    locale: string;
    name: string;
}

export interface BundleAddItem {
    productId: number;
    name: string;
    price: number;
    image?: string;
    description?: string;
    materialsIds: number[];
    materials: MaterialInBasket[];
    note: string;
}

export interface CartContextType {
    cart: CartState;
    // allow caller to provide quantity and materialsIds when adding
    cartResponse: CartStateResponse | null;
    addToCart: (item: Omit<CartItem, 'id'>) => void;
    addBundleToCart: (campaignId: number, bundlePrice: number, originalTotal: number, items: BundleAddItem[]) => void;
    removeFromCart: (itemId: string) => void;
    updateQuantity: (itemId: string, quantity: number) => void;
    updateNote: (itemId: string, note: string) => void;
    clearCart: () => void;
    syncCartToDatabase: () => Promise<void>;
    loadCartFromLocalStorage: () => void;
}
