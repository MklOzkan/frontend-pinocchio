export type Category = {
    id: number;
    name: string;
    image: string;
    description: string;
    parentId?: number;
    isDefault?: boolean;
};

export type Allergens = {
    id: number;
    name: string;
};

export type Product = {
    id: number;
    preperationTime: string;
    deliveryTime: string;
    image: string;
    images: string[];
    rating: number;
    name: string;
    description: string;
    price: number;
    discountedPrice: number;
    materials: string[];
    isActive: boolean;
    categoryId: number;
    allergens: Allergens[];
};

export interface ProductResponseForUser {
    id: number;
    name: string;
    description: string;
    price: number;
    discountedPrice: number;
    image?: string;
    isActive: boolean;
    rating: number;
    preparationTime?: string;
    deliveryTime?: string;
    defaultMaterials: MaterialResponseForUser[];
    category: CategoryResponseForUser;
    allergens: AllergenResponseForUser[];
}

export interface MaterialResponseForUser {
    id: number;
    name: string;
    currentPrice: number;
}

export interface MaterialCategoryResponseForUser {
    id: number;
    name: string;
}

export interface AllergenResponseForUser {
    id: number;
    name: string;
    description?: string;
}

export interface CategoryResponseForUser {
    id: number;
    name: string;
    slug: string;
    availableMaterials: MaterialResponseForUser[];
}

export type ProductFilter = {
    id?: number;
    name?: string;
    isActive?: boolean;
    minPrice?: number;
    maxPrice?: number;
    category?: number;
};

export interface ProductListResponseForUser {
    products: ProductResponseForUser[];
    totalCount: number;
    category: CategoryResponseForUser | null;
}
